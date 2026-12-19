<?php

declare(strict_types=1);

use App\Controllers\AccountsPlantController;
use App\Controllers\AuthController;
use App\Controllers\CommercialController;
use App\Controllers\DashboardController;
use App\Controllers\OnboardingController;
use App\Controllers\PartiesController;
use App\Controllers\ProcurementController;
use App\Controllers\ProductionController;
use App\Core\Router;
use App\Middleware\AuthMiddleware;
use App\Middleware\CsrfMiddleware;
use App\Middleware\TenantMiddleware;

return static function (Router $router): void {
    // Public Health & Auth
    $router->get('/api/health', [DashboardController::class, 'health']);
    $router->get('/login', [AuthController::class, 'showLogin']);
    $router->post('/login', [AuthController::class, 'login'], [CsrfMiddleware::class]);
    $router->post('/logout', [AuthController::class, 'logout'], [AuthMiddleware::class, CsrfMiddleware::class]);

    // Single-Mill Licensing Onboarding -> Preview -> Confirm OK
    $router->get('/onboarding/mill', [OnboardingController::class, 'showCreate'], [AuthMiddleware::class]);
    $router->post('/onboarding/mill', [OnboardingController::class, 'storeCreate'], [AuthMiddleware::class, CsrfMiddleware::class]);
    $router->get('/onboarding/preview', [OnboardingController::class, 'showPreview'], [AuthMiddleware::class]);
    $router->post('/onboarding/update', [OnboardingController::class, 'updatePreview'], [AuthMiddleware::class, CsrfMiddleware::class]);
    $router->post('/onboarding/confirm', [OnboardingController::class, 'confirmPreview'], [AuthMiddleware::class, CsrfMiddleware::class]);

    $authTenant = [AuthMiddleware::class, TenantMiddleware::class];
    $authTenantCsrf = [AuthMiddleware::class, TenantMiddleware::class, CsrfMiddleware::class];

    // Home Workspace & Executive Analytics
    $router->get('/', [DashboardController::class, 'index'], $authTenant);
    $router->get('/dashboard', [DashboardController::class, 'index'], $authTenant);
    $router->get('/api/dashboard', [DashboardController::class, 'apiData'], $authTenant);

    // M1: Farmers & Suppliers
    $router->get('/modules/farmers', [PartiesController::class, 'farmersIndex'], $authTenant);
    $router->post('/modules/farmers', [PartiesController::class, 'storeFarmer'], $authTenantCsrf);
    $router->post('/modules/farmers/{id}/delete', [PartiesController::class, 'deleteFarmer'], $authTenantCsrf);
    $router->get('/api/farmers', [PartiesController::class, 'farmersIndex'], $authTenant);
    $router->post('/api/farmers', [PartiesController::class, 'storeFarmer'], $authTenantCsrf);
    $router->delete('/api/farmers/{id}', [PartiesController::class, 'deleteFarmer'], $authTenantCsrf);

    // M2: Customers & Milling Parties
    $router->get('/modules/customers', [PartiesController::class, 'customersIndex'], $authTenant);
    $router->post('/modules/customers', [PartiesController::class, 'storeCustomer'], $authTenantCsrf);
    $router->post('/modules/customers/{id}/delete', [PartiesController::class, 'deleteCustomer'], $authTenantCsrf);
    $router->get('/api/customers', [PartiesController::class, 'customersIndex'], $authTenant);
    $router->post('/api/customers', [PartiesController::class, 'storeCustomer'], $authTenantCsrf);
    $router->delete('/api/customers/{id}', [PartiesController::class, 'deleteCustomer'], $authTenantCsrf);

    // M3: Digital Weighbridge
    $router->get('/modules/weighbridge', [ProcurementController::class, 'weighbridgeIndex'], $authTenant);
    $router->post('/modules/weighbridge/first-weight', [ProcurementController::class, 'storeFirstWeight'], $authTenantCsrf);
    $router->post('/modules/weighbridge/{id}/second-weight', [ProcurementController::class, 'recordSecondWeight'], $authTenantCsrf);
    $router->get('/modules/weighbridge/{id}/slip', [ProcurementController::class, 'printWeightSlip'], $authTenant);
    $router->get('/api/weighbridge', [ProcurementController::class, 'weighbridgeIndex'], $authTenant);
    $router->post('/api/weighbridge/first-weight', [ProcurementController::class, 'storeFirstWeight'], $authTenantCsrf);
    $router->put('/api/weighbridge/{id}/second-weight', [ProcurementController::class, 'recordSecondWeight'], $authTenantCsrf);

    // M4: Paddy Procurement
    $router->get('/modules/paddy-purchase', [ProcurementController::class, 'purchasesIndex'], $authTenant);
    $router->post('/modules/paddy-purchase', [ProcurementController::class, 'storePurchase'], $authTenantCsrf);
    $router->get('/api/purchases', [ProcurementController::class, 'purchasesIndex'], $authTenant);
    $router->post('/api/purchases', [ProcurementController::class, 'storePurchase'], $authTenantCsrf);

    // M5: Quality Lab & Grading
    $router->get('/modules/quality-lab', [ProcurementController::class, 'qualityLabIndex'], $authTenant);
    $router->post('/modules/quality-lab', [ProcurementController::class, 'storeQualityTest'], $authTenantCsrf);
    $router->get('/api/quality-lab', [ProcurementController::class, 'qualityLabIndex'], $authTenant);
    $router->post('/api/quality-lab', [ProcurementController::class, 'storeQualityTest'], $authTenantCsrf);

    // M6: Hydrothermal Parboiling & Drying
    $router->get('/modules/parboiling', [ProductionController::class, 'parboilingIndex'], $authTenant);
    $router->post('/modules/parboiling', [ProductionController::class, 'storeParboiling'], $authTenantCsrf);
    $router->post('/modules/parboiling/{id}/complete', [ProductionController::class, 'completeParboiling'], $authTenantCsrf);
    $router->get('/api/parboiling', [ProductionController::class, 'parboilingIndex'], $authTenant);
    $router->post('/api/parboiling', [ProductionController::class, 'storeParboiling'], $authTenantCsrf);

    // M7: Milling & Emery Whitening
    $router->get('/modules/milling', [ProductionController::class, 'millingIndex'], $authTenant);
    $router->post('/modules/milling', [ProductionController::class, 'storeMilling'], $authTenantCsrf);
    $router->get('/api/milling', [ProductionController::class, 'millingIndex'], $authTenant);
    $router->post('/api/milling', [ProductionController::class, 'storeMilling'], $authTenantCsrf);

    // M8: AI Optical Color Sorting
    $router->get('/modules/color-sorting', [ProductionController::class, 'colorSortingIndex'], $authTenant);
    $router->post('/modules/color-sorting', [ProductionController::class, 'storeColorSorting'], $authTenantCsrf);
    $router->get('/api/color-sorting', [ProductionController::class, 'colorSortingIndex'], $authTenant);
    $router->post('/api/color-sorting', [ProductionController::class, 'storeColorSorting'], $authTenantCsrf);

    // M9: Finished Goods & Godowns
    $router->get('/modules/finished-goods', [ProductionController::class, 'finishedGoodsIndex'], $authTenant);
    $router->post('/modules/finished-goods', [ProductionController::class, 'storeFinishedGood'], $authTenantCsrf);
    $router->get('/api/finished-goods', [ProductionController::class, 'finishedGoodsIndex'], $authTenant);
    $router->post('/api/finished-goods', [ProductionController::class, 'storeFinishedGood'], $authTenantCsrf);

    // M10: By-Product Recovery
    $router->get('/modules/by-products', [CommercialController::class, 'byProductsIndex'], $authTenant);
    $router->post('/modules/by-products/sale', [CommercialController::class, 'storeByProductSale'], $authTenantCsrf);
    $router->get('/api/by-products', [CommercialController::class, 'byProductsIndex'], $authTenant);
    $router->post('/api/by-products/sale', [CommercialController::class, 'storeByProductSale'], $authTenantCsrf);

    // M11: Custom Milling (CMR / Job Work)
    $router->get('/modules/custom-milling', [CommercialController::class, 'customMillingIndex'], $authTenant);
    $router->post('/modules/custom-milling', [CommercialController::class, 'storeCustomMilling'], $authTenantCsrf);
    $router->post('/modules/custom-milling/{id}/deliver', [CommercialController::class, 'deliverCustomMilling'], $authTenantCsrf);
    $router->get('/api/custom-milling', [CommercialController::class, 'customMillingIndex'], $authTenant);
    $router->post('/api/custom-milling', [CommercialController::class, 'storeCustomMilling'], $authTenantCsrf);

    // M12: Sales & Dispatch Challan
    $router->get('/modules/sales-dispatch', [CommercialController::class, 'salesDispatchIndex'], $authTenant);
    $router->post('/modules/sales-dispatch', [CommercialController::class, 'storeSalesDispatch'], $authTenantCsrf);
    $router->get('/modules/sales-dispatch/{id}/invoice', [CommercialController::class, 'printSalesInvoice'], $authTenant);
    $router->get('/api/sales-dispatch', [CommercialController::class, 'salesDispatchIndex'], $authTenant);
    $router->post('/api/sales-dispatch', [CommercialController::class, 'storeSalesDispatch'], $authTenantCsrf);

    // M13: Bardana (Gunny Bags)
    $router->get('/modules/bardana', [AccountsPlantController::class, 'bardanaIndex'], $authTenant);
    $router->post('/modules/bardana', [AccountsPlantController::class, 'storeBardana'], $authTenantCsrf);
    $router->get('/api/bardana', [AccountsPlantController::class, 'bardanaIndex'], $authTenant);
    $router->post('/api/bardana', [AccountsPlantController::class, 'storeBardana'], $authTenantCsrf);

    // M14: Financial Ledger & Accounts
    $router->get('/modules/finance', [AccountsPlantController::class, 'financeIndex'], $authTenant);
    $router->post('/modules/finance', [AccountsPlantController::class, 'storeFinanceVoucher'], $authTenantCsrf);
    $router->get('/api/finance', [AccountsPlantController::class, 'financeIndex'], $authTenant);
    $router->post('/api/finance', [AccountsPlantController::class, 'storeFinanceVoucher'], $authTenantCsrf);

    // M15: Mill Machinery Maintenance
    $router->get('/modules/maintenance', [AccountsPlantController::class, 'maintenanceIndex'], $authTenant);
    $router->post('/modules/maintenance', [AccountsPlantController::class, 'storeMaintenance'], $authTenantCsrf);
    $router->get('/api/maintenance', [AccountsPlantController::class, 'maintenanceIndex'], $authTenant);
    $router->post('/api/maintenance', [AccountsPlantController::class, 'storeMaintenance'], $authTenantCsrf);

    // M16: System & Multi-Tenant Settings
    $router->get('/modules/settings', [AccountsPlantController::class, 'settingsIndex'], $authTenant);
    $router->post('/modules/settings', [AccountsPlantController::class, 'updateSettings'], $authTenantCsrf);
    $router->get('/api/settings', [AccountsPlantController::class, 'settingsIndex'], $authTenant);
    $router->put('/api/settings', [AccountsPlantController::class, 'updateSettings'], $authTenantCsrf);
};
