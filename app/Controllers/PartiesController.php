<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;

/**
 * Handles Module 1 (Farmers & Suppliers) and Module 2 (Customers & Milling Parties).
 */
final class PartiesController extends BaseController
{
    public function farmersIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM farmers_suppliers WHERE tenant_id = ? AND is_active = 1 ORDER BY id DESC', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_count,
                COALESCE(SUM(CASE WHEN party_type = 'FARMER' THEN 1 ELSE 0 END), 0) AS total_farmers,
                COALESCE(SUM(CASE WHEN party_type != 'FARMER' THEN 1 ELSE 0 END), 0) AS total_agents,
                COALESCE(SUM(current_balance), 0) AS total_payable
             FROM farmers_suppliers WHERE tenant_id = ? AND is_active = 1",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }

        $this->render('modules/farmers', [
            'pageTitle' => 'Farmers & Suppliers',
            'activeModule' => 'farmers',
            'farmers' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeFarmer(Request $request): void
    {
        $tid = $this->tenantId();
        $data = [
            'party_type' => $request->string('party_type', 'FARMER'),
            'name' => $request->string('name'),
            'phone' => $request->string('phone'),
            'village' => $request->string('village'),
            'mandal' => $request->string('mandal'),
            'district' => $request->string('district'),
            'bank_name' => $request->string('bank_name'),
            'bank_account_no' => $request->string('bank_account_no'),
            'ifsc_code' => strtoupper($request->string('ifsc_code')),
            'pan_or_aadhar' => strtoupper($request->string('pan_or_aadhar')),
            'opening_balance' => $request->float('opening_balance', 0.0),
        ];

        $errors = Validator::validate($data, [
            'name' => 'required|min:2',
            'phone' => 'required',
            'opening_balance' => 'non_negative',
        ]);
        if ($errors !== []) {
            $err = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($err, 422, $errors);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/farmers');
        }

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM farmers_suppliers WHERE tenant_id = ?', [$tid]);
        $code = 'FRM-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            'INSERT INTO farmers_suppliers (tenant_id, code, name, party_type, village, mandal, district, phone, bank_name, bank_account_no, ifsc_code, pan_or_aadhar, opening_balance, current_balance, is_active, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
            [
                $tid, $code, $data['name'], $data['party_type'], $data['village'], $data['mandal'],
                $data['district'], $data['phone'], $data['bank_name'], $data['bank_account_no'],
                $data['ifsc_code'], $data['pan_or_aadhar'], $data['opening_balance'], $data['opening_balance'],
                date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_FARMER', 'farmers_suppliers', $res['lastInsertId'], ['name' => $data['name'], 'code' => $code]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'code' => $code], 'Farmer / supplier added.', 201);
        }
        Session::flash('success', "Farmer/Supplier {$data['name']} ({$code}) saved.");
        Response::redirect('/modules/farmers');
    }

    public function deleteFarmer(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $fid = (int) $id;
        $row = Database::queryOne('SELECT id, name FROM farmers_suppliers WHERE id = ? AND tenant_id = ?', [$fid, $tid]);
        if ($row === null) {
            if ($request->isAjax()) {
                Response::error('Supplier not found.', 404);
            }
            Session::flash('error', 'Supplier record not found.');
            Response::redirect('/modules/farmers');
        }
        Database::execute('UPDATE farmers_suppliers SET is_active = 0 WHERE id = ? AND tenant_id = ?', [$fid, $tid]);
        $this->audit('DELETE_FARMER', 'farmers_suppliers', $fid, null, ['name' => $row['name']]);

        if ($request->isAjax()) {
            Response::success(['deleted' => true], 'Supplier removed.');
        }
        Session::flash('success', "Removed {$row['name']}.");
        Response::redirect('/modules/farmers');
    }

    public function customersIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM customers WHERE tenant_id = ? AND is_active = 1 ORDER BY id DESC', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_count,
                COALESCE(SUM(CASE WHEN supports_custom_milling = 1 THEN 1 ELSE 0 END), 0) AS custom_parties,
                COALESCE(SUM(current_balance), 0) AS total_receivable
             FROM customers WHERE tenant_id = ? AND is_active = 1",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }

        $this->render('modules/customers', [
            'pageTitle' => 'Customers & Milling Parties',
            'activeModule' => 'customers',
            'customers' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeCustomer(Request $request): void
    {
        $tid = $this->tenantId();
        $data = [
            'customer_type' => $request->string('customer_type', 'WHOLESALER'),
            'name' => $request->string('name'),
            'business_name' => $request->string('business_name'),
            'phone' => $request->string('phone'),
            'gstin' => strtoupper($request->string('gstin')),
            'email' => $request->string('email'),
            'address' => $request->string('address'),
            'state' => $request->string('state', 'Telangana'),
            'supports_custom_milling' => $request->bool('supports_custom_milling', false) ? 1 : 0,
            'opening_balance' => $request->float('opening_balance', 0.0),
        ];

        $errors = Validator::validate($data, [
            'name' => 'required|min:2',
            'phone' => 'required',
            'gstin' => 'gstin',
            'opening_balance' => 'non_negative',
        ]);
        if ($errors !== []) {
            $err = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($err, 422, $errors);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/customers');
        }

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM customers WHERE tenant_id = ?', [$tid]);
        $code = 'CUST-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            'INSERT INTO customers (tenant_id, code, name, business_name, customer_type, phone, email, address, state, gstin, supports_custom_milling, opening_balance, current_balance, is_active, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
            [
                $tid, $code, $data['name'], $data['business_name'], $data['customer_type'],
                $data['phone'], $data['email'], $data['address'], $data['state'], $data['gstin'],
                $data['supports_custom_milling'], $data['opening_balance'], $data['opening_balance'],
                date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_CUSTOMER', 'customers', $res['lastInsertId'], ['name' => $data['name'], 'code' => $code]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'code' => $code], 'Customer saved.', 201);
        }
        Session::flash('success', "Customer {$data['name']} ({$code}) created.");
        Response::redirect('/modules/customers');
    }

    public function deleteCustomer(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $cid = (int) $id;
        $row = Database::queryOne('SELECT id, name FROM customers WHERE id = ? AND tenant_id = ?', [$cid, $tid]);
        if ($row === null) {
            if ($request->isAjax()) {
                Response::error('Customer not found.', 404);
            }
            Session::flash('error', 'Customer record not found.');
            Response::redirect('/modules/customers');
        }
        Database::execute('UPDATE customers SET is_active = 0 WHERE id = ? AND tenant_id = ?', [$cid, $tid]);
        $this->audit('DELETE_CUSTOMER', 'customers', $cid, null, ['name' => $row['name']]);

        if ($request->isAjax()) {
            Response::success(['deleted' => true], 'Customer removed.');
        }
        Session::flash('success', "Removed {$row['name']}.");
        Response::redirect('/modules/customers');
    }
}
