<?php
/*
 * Copy this file to config.php (same folder) and fill in the values from
 * cPanel > MySQL Databases. On Himalayan Host, cPanel prefixes database and
 * user names with your cPanel username, e.g. "sangrila_express".
 *
 * config.php is ignored by Git and blocked from web access by api/.htaccess.
 */
return [
    'db' => [
        'host'     => 'localhost',
        'port'     => 3306,
        'name'     => 'cpaneluser_sangrila',
        'user'     => 'cpaneluser_sneapi',
        'password' => 'CHANGE_ME',
    ],

    // Long random string used to hash visitor IPs for rate limiting.
    'app_secret' => 'CHANGE_ME_TO_A_LONG_RANDOM_STRING',

    // One-time token required by api/install.php to create the first admin.
    // Leave empty ('') after setup to disable the installer completely.
    'setup_token' => 'CHANGE_ME_SETUP_TOKEN',

    // Set to false only for local development over plain http.
    'secure_cookies' => true,

    'timezone' => 'Asia/Kathmandu',
];
