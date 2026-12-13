<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_bootstrap.php';

require_method('GET');
$admin = require_admin();

json_out(['admin' => ['id' => (int) $admin['id'], 'name' => $admin['name'], 'email' => $admin['email']]]);
