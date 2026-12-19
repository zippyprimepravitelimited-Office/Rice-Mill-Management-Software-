<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\AuditLogger;
use App\Core\Auth;
use App\Core\Csrf;
use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

final class AuthController extends BaseController
{
    public function showLogin(Request $request): void
    {
        if (Auth::check()) {
            if (!Auth::hasRegisteredMill()) {
                Response::redirect('/onboarding/mill');
            }
            if (!Auth::isMillConfirmed()) {
                Response::redirect('/onboarding/preview');
            }
            Response::redirect('/');
        }

        Response::view('auth/login', [
            'pageTitle' => 'Sign In — Rice Mill Management Software',
            'csrfToken' => Csrf::token(),
            'error' => Session::flash('error'),
            'success' => Session::flash('success'),
        ], 'layouts/auth');
    }

    public function login(Request $request): void
    {
        $identity = $request->string('identity') !== ''
            ? $request->string('identity')
            : ($request->string('username') !== '' ? $request->string('username') : $request->string('email'));
        $password = (string) $request->input('password', '');

        if ($identity === '' || $password === '') {
            if ($request->isAjax()) {
                Response::error('Username/Email and password are required.', 422);
            }
            Session::flash('error', 'Please enter your authorized username/email and password.');
            Response::redirect('/login');
        }

        $user = Database::queryOne(
            'SELECT * FROM users WHERE (username = ? OR LOWER(email) = LOWER(?)) AND is_active = 1 LIMIT 1',
            [$identity, $identity]
        );

        if ($user === null || !Auth::verifyPassword($password, (string) $user['password_hash'])) {
            if ($user !== null) {
                AuditLogger::log('LOGIN_FAILED', 'users', (int) $user['id'], ['identity' => $identity], null, (int) $user['tenant_id'], (int) $user['id']);
            }
            if ($request->isAjax()) {
                Response::error('Invalid credentials.', 401);
            }
            Session::flash('error', 'Invalid credentials or account inactive.');
            Response::redirect('/login');
        }

        Auth::login($user);
        Database::execute('UPDATE users SET last_login = ? WHERE id = ?', [date('Y-m-d H:i:s'), (int) $user['id']]);
        Csrf::rotate();
        AuditLogger::log('LOGIN_SUCCESS', 'users', (int) $user['id'], ['username' => $user['username']], null, (int) $user['tenant_id'], (int) $user['id']);

        $redirectTarget = '/';
        if ((int) ($user['has_registered_mill'] ?? 0) === 0) {
            $redirectTarget = '/onboarding/mill';
        } elseif (!Auth::isMillConfirmed()) {
            $redirectTarget = '/onboarding/preview';
        }

        if ($request->isAjax()) {
            Response::success(['redirect' => $redirectTarget, 'has_registered_mill' => (int) ($user['has_registered_mill'] ?? 0) === 1], 'Signed in.');
        }
        Response::redirect($redirectTarget);
    }

    public function logout(Request $request): void
    {
        $uid = Auth::id();
        $tid = Auth::tenantId();
        if ($uid !== null && $tid !== null) {
            AuditLogger::log('LOGOUT', 'users', $uid, null, null, $tid, $uid);
        }
        Auth::logout();

        if ($request->isAjax()) {
            Response::success(['redirect' => '/login'], 'Logged out.');
        }
        Response::redirect('/login');
    }
}
