<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Csrf;
use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Seeder;
use App\Core\Session;
use App\Core\Validator;

/**
 * 3-Step Single-Mill Licensing Workflow:
 * Step 1: Create Rice Mill Account (/onboarding/mill)
 * Step 2: Preview & Inline Edit Details (/onboarding/preview)
 * Step 3: OK — Confirm & Open Home Page (/onboarding/confirm -> /)
 */
final class OnboardingController extends BaseController
{
    public function showCreate(Request $request): void
    {
        if (Auth::hasRegisteredMill()) {
            if (!Auth::isMillConfirmed()) {
                Response::redirect('/onboarding/preview');
            }
            Response::redirect('/');
        }

        Response::view('onboarding/create_mill', [
            'pageTitle' => 'Register Rice Mill — Step 1',
            'authUser' => Auth::user(),
            'csrfToken' => Csrf::token(),
            'error' => Session::flash('error'),
            'old' => Session::flash('old_input') ?? [],
        ], 'layouts/auth');
    }

    public function storeCreate(Request $request): void
    {
        $user = Auth::user();
        if ($user === null) {
            Response::redirect('/login');
        }

        // Strict 1 Login = 1 Rice Mill protection
        if ((int) ($user['has_registered_mill'] ?? 0) === 1) {
            if ($request->isAjax()) {
                Response::error('Single-mill license lock: This account already registered a Rice Mill.', 409);
            }
            Response::redirect(Auth::isMillConfirmed() ? '/' : '/onboarding/preview');
        }

        $data = [
            'name' => $request->string('name'),
            'code' => strtoupper($request->string('code')),
            'owner_name' => $request->string('owner_name'),
            'phone' => $request->string('phone'),
            'state' => $request->string('state', 'Telangana'),
            'district' => $request->string('district'),
            'address' => $request->string('address'),
            'fssai_number' => $request->string('fssai_number'),
            'license_number' => $request->string('license_number'),
            'gstin' => strtoupper($request->string('gstin')),
            'pan_no' => strtoupper($request->string('pan_no')),
            'capacity_tph' => $request->float('capacity_tph', 6.0),
        ];

        $errors = Validator::validate($data, [
            'name' => 'required|min:2',
            'owner_name' => 'required|min:2',
            'phone' => 'required',
            'state' => 'required',
            'district' => 'required',
            'address' => 'required|min:4',
            'fssai_number' => 'required|fssai',
            'license_number' => 'required|min:4',
            'gstin' => 'gstin',
        ]);

        if ($errors !== []) {
            $firstErr = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($firstErr, 422, $errors);
            }
            Session::flash('error', $firstErr);
            Session::flash('old_input', $data);
            Response::redirect('/onboarding/mill');
        }

        if ($data['code'] === '') {
            $prefix = strtoupper(preg_replace('/[^A-Za-z]/', '', $data['name']) ?? 'RM');
            $data['code'] = substr(str_pad($prefix, 4, 'X'), 0, 4) . random_int(100, 999);
        } else {
            $dup = Database::queryOne('SELECT id FROM companies WHERE code = ?', [$data['code']]);
            if ($dup !== null) {
                $data['code'] .= random_int(10, 99);
            }
        }

        $newTenantId = Database::transaction(static function () use ($data, $user): int {
            $now = date('Y-m-d H:i:s');
            $res = Database::execute(
                'INSERT INTO companies (code, name, business_type, owner_name, phone, email, address, state, district, gstin, pan_no, fssai_number, license_number, capacity_tph, is_confirmed, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)',
                [
                    $data['code'], $data['name'], 'RICE_MILL', $data['owner_name'], $data['phone'],
                    $user['email'], $data['address'], $data['state'], $data['district'],
                    $data['gstin'], $data['pan_no'], $data['fssai_number'], $data['license_number'],
                    $data['capacity_tph'], $now, $now,
                ]
            );
            $tid = $res['lastInsertId'];

            Database::execute(
                'UPDATE users SET tenant_id = ?, has_registered_mill = 1, updated_at = ? WHERE id = ?',
                [$tid, $now, (int) $user['id']]
            );

            Seeder::seedStarterForNewMill($tid, $data);
            return $tid;
        });

        Auth::clearCache();
        Session::set('tenant_id', $newTenantId);
        $this->audit('CREATE_MILL_DRAFT', 'companies', $newTenantId, ['name' => $data['name'], 'code' => $data['code']], null);

        if ($request->isAjax()) {
            Response::success(['redirect' => '/onboarding/preview', 'tenant_id' => $newTenantId], 'Rice Mill registered. Proceed to preview.');
        }
        Response::redirect('/onboarding/preview');
    }

    public function showPreview(Request $request): void
    {
        if (!Auth::hasRegisteredMill()) {
            Response::redirect('/onboarding/mill');
        }
        if (Auth::isMillConfirmed()) {
            Response::redirect('/');
        }

        Response::view('onboarding/preview_mill', [
            'pageTitle' => 'Preview Your Rice Mill Details — Step 2',
            'authUser' => Auth::user(),
            'company' => Auth::activeCompany(),
            'csrfToken' => Csrf::token(),
            'error' => Session::flash('error'),
            'success' => Session::flash('success'),
        ], 'layouts/auth');
    }

    public function updatePreview(Request $request): void
    {
        if (!Auth::hasRegisteredMill()) {
            Response::redirect('/onboarding/mill');
        }
        if (Auth::isMillConfirmed()) {
            Response::redirect('/');
        }

        $company = Auth::activeCompany();
        $tid = (int) $company['id'];

        $fields = [
            'name' => $request->string('name'),
            'owner_name' => $request->string('owner_name'),
            'phone' => $request->string('phone'),
            'state' => $request->string('state', 'Telangana'),
            'district' => $request->string('district'),
            'address' => $request->string('address'),
            'fssai_number' => $request->string('fssai_number'),
            'license_number' => $request->string('license_number'),
            'gstin' => strtoupper($request->string('gstin')),
            'capacity_tph' => $request->float('capacity_tph', 6.0),
        ];

        $errors = Validator::validate($fields, [
            'name' => 'required|min:2',
            'owner_name' => 'required',
            'phone' => 'required',
            'district' => 'required',
            'address' => 'required',
            'fssai_number' => 'required',
            'license_number' => 'required',
            'gstin' => 'gstin',
        ]);

        if ($errors !== []) {
            $firstErr = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($firstErr, 422, $errors);
            }
            Session::flash('error', $firstErr);
            Response::redirect('/onboarding/preview');
        }

        Database::transaction(static function () use ($fields, $tid): void {
            $now = date('Y-m-d H:i:s');
            Database::execute(
                'UPDATE companies SET name = ?, owner_name = ?, phone = ?, state = ?, district = ?, address = ?, fssai_number = ?, license_number = ?, gstin = ?, capacity_tph = ?, updated_at = ? WHERE id = ?',
                [
                    $fields['name'], $fields['owner_name'], $fields['phone'], $fields['state'], $fields['district'],
                    $fields['address'], $fields['fssai_number'], $fields['license_number'], $fields['gstin'],
                    $fields['capacity_tph'], $now, $tid,
                ]
            );
            Database::execute(
                'UPDATE mill_system_configurations SET company_name = ?, state = ?, district = ?, address = ?, fssai_license = ?, factory_license = ?, gstin = ?, updated_at = ? WHERE tenant_id = ?',
                [
                    $fields['name'], $fields['state'], $fields['district'], $fields['address'],
                    $fields['fssai_number'], $fields['license_number'], $fields['gstin'], $now, $tid,
                ]
            );
        });

        Auth::clearCache();
        $this->audit('UPDATE_MILL_PREVIEW', 'companies', $tid, $fields, null);

        if ($request->isAjax()) {
            Response::success(['redirect' => '/onboarding/preview'], 'Mill details updated.');
        }
        Session::flash('success', 'Rice Mill details updated. Review and click OK to enter Workspace.');
        Response::redirect('/onboarding/preview');
    }

    public function confirmPreview(Request $request): void
    {
        if (!Auth::hasRegisteredMill()) {
            Response::redirect('/onboarding/mill');
        }
        $company = Auth::activeCompany();
        $tid = (int) $company['id'];

        Database::execute('UPDATE companies SET is_confirmed = 1, updated_at = ? WHERE id = ?', [date('Y-m-d H:i:s'), $tid]);
        Auth::clearCache();
        $this->audit('CONFIRM_MILL_ACTIVE', 'companies', $tid, ['name' => $company['name']], null);

        if ($request->isAjax()) {
            Response::success(['redirect' => '/'], 'Rice Mill confirmed!');
        }
        Session::flash('success', 'Welcome! ' . $company['name'] . ' is now active and licensed.');
        Response::redirect('/');
    }
}
