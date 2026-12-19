<?php

declare(strict_types=1);

/**
 * Central navigation & 16-module workspace box registry.
 * Organized into 4 operational sections x 4 modules (compact horizontal boxes).
 */
return [
    'home_sections' => [
        'procurement' => [
            'title' => 'Procurement & Weighbridge',
            'items' => [
                [
                    'module' => 'farmers',
                    'label' => 'Farmers & Suppliers',
                    'sub' => 'Mandi agents, growers & bank payees',
                    'href' => '/modules/farmers',
                    'icon' => '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
                ],
                [
                    'module' => 'customers',
                    'label' => 'Customers & Milling Parties',
                    'sub' => 'Wholesalers, exporters & CMR buyers',
                    'href' => '/modules/customers',
                    'icon' => '<path d="M3 21h18"/><path d="M5 21V7l8-4 6 4v14"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/><path d="M14 9h1"/><path d="M14 13h1"/>',
                ],
                [
                    'module' => 'weighbridge',
                    'label' => 'Digital Weighbridge',
                    'sub' => 'Gross/tare truck scale & weight slips',
                    'href' => '/modules/weighbridge',
                    'icon' => '<path d="M12 3v18"/><path d="m6 7 6-4 6 4"/><rect x="3" y="13" width="6" height="5" rx="1"/><rect x="15" y="13" width="6" height="5" rx="1"/>',
                ],
                [
                    'module' => 'paddy-purchase',
                    'label' => 'Paddy Procurement',
                    'sub' => 'Moisture cuts, hamali & supplier bills',
                    'href' => '/modules/paddy-purchase',
                    'icon' => '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="m9 15 3-3 3 3"/>',
                ],
            ],
        ],
        'processing' => [
            'title' => 'Processing & Milling',
            'items' => [
                [
                    'module' => 'quality-lab',
                    'label' => 'Quality Lab & Grading',
                    'sub' => 'Moisture analysis, yield & lab grade',
                    'href' => '/modules/quality-lab',
                    'icon' => '<path d="M9 3h6"/><path d="M10 3v6.5L5.2 18.2A2 2 0 0 0 7 21h10a2 2 0 0 0 1.8-2.8L14 9.5V3"/><path d="M8.5 14h7"/>',
                ],
                [
                    'module' => 'parboiling',
                    'label' => 'Hydrothermal Parboiling & Drying',
                    'sub' => 'Soaking vats, boiler steam & dryers',
                    'href' => '/modules/parboiling',
                    'icon' => '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
                ],
                [
                    'module' => 'milling',
                    'label' => 'Milling & Emery Whitening',
                    'sub' => 'Whitener runs & head rice yield',
                    'href' => '/modules/milling',
                    'icon' => '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
                ],
                [
                    'module' => 'color-sorting',
                    'label' => 'AI Optical Color Sorting',
                    'sub' => 'Sortex chutes, defects & purity %',
                    'href' => '/modules/color-sorting',
                    'icon' => '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
                ],
            ],
        ],
        'inventory' => [
            'title' => 'Inventory, CMR & Sales',
            'items' => [
                [
                    'module' => 'finished-goods',
                    'label' => 'Finished Goods & Godowns',
                    'sub' => 'Stacked rice lots, bags & warehouse',
                    'href' => '/modules/finished-goods',
                    'icon' => '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
                ],
                [
                    'module' => 'by-products',
                    'label' => 'By-Product Recovery',
                    'sub' => 'Bran, husk & broken stock dispatches',
                    'href' => '/modules/by-products',
                    'icon' => '<path d="M12 22v-7l-2-2"/><path d="M17 8v.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0Z"/>',
                ],
                [
                    'module' => 'custom-milling',
                    'label' => 'Custom Milling (Job Work)',
                    'sub' => 'Govt CMR 67% outturn & party orders',
                    'href' => '/modules/custom-milling',
                    'icon' => '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10"/><path d="M7 12h10"/><path d="M7 16h6"/>',
                ],
                [
                    'module' => 'sales-dispatch',
                    'label' => 'Sales & Dispatch Challan',
                    'sub' => 'GST tax invoices, e-way & gate pass',
                    'href' => '/modules/sales-dispatch',
                    'icon' => '<path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
                ],
            ],
        ],
        'accounts' => [
            'title' => 'Accounts, Plant & Compliance',
            'items' => [
                [
                    'module' => 'bardana',
                    'label' => 'Bardana (Gunny Bags)',
                    'sub' => 'HDPE & jute bag balance ledger',
                    'href' => '/modules/bardana',
                    'icon' => '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
                ],
                [
                    'module' => 'finance',
                    'label' => 'Financial Ledger & Accounts',
                    'sub' => 'Receipts, payments & cash flow books',
                    'href' => '/modules/finance',
                    'icon' => '<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5h5"/><path d="M9.5 12.5h5"/><path d="M12 9.5v6"/>',
                ],
                [
                    'module' => 'maintenance',
                    'label' => 'Mill Machinery Maintenance',
                    'sub' => 'Service logs, parts & due-soon alerts',
                    'href' => '/modules/maintenance',
                    'icon' => '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
                ],
                [
                    'module' => 'settings',
                    'label' => 'System & Multi-Tenant Settings',
                    'sub' => 'Mill identity, FSSAI, GSTIN & MSP config',
                    'href' => '/modules/settings',
                    'icon' => '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
                ],
            ],
        ],
    ],
];
