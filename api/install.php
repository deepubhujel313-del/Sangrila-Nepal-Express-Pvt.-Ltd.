<?php
/*
 * One-time installer: creates the first admin account.
 * Requires the setup_token from config.php and refuses to run once any admin
 * exists. Delete this file from the server after you have signed in.
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');

$token = (string) ($CONFIG['setup_token'] ?? '');
$disabled = $token === '' || str_starts_with($token, 'CHANGE_ME');
$hasAdmin = !$disabled && (int) db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
$message = '';
$done = false;

if (!$disabled && !$hasAdmin && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');
    $given = (string) ($_POST['token'] ?? '');

    if (!hash_equals($token, $given)) {
        $message = 'Setup token is incorrect.';
    } elseif (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        $message = 'Enter a name (2-100 characters).';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = 'Enter a valid email address.';
    } elseif (strlen($password) < 10 || strlen($password) > 200) {
        $message = 'Password must be at least 10 characters.';
    } else {
        db()->prepare('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)')
            ->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
        $done = true;
    }
}

$h = fn (string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sangrila Nepal Express — Setup</title>
<style>
  body { font-family: system-ui, sans-serif; background: #f4f5f7; color: #141821; margin: 0; padding: 40px 16px; line-height: 1.5; }
  main { max-width: 420px; margin: 0 auto; background: #fff; border: 1px solid #d9dce3; border-radius: 8px; padding: 28px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  label { display: block; font-size: 14px; font-weight: 600; margin-top: 14px; }
  input { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #c4c8d0; border-radius: 6px; font-size: 15px; margin-top: 4px; }
  button { margin-top: 20px; width: 100%; padding: 12px; background: #b3122e; color: #fff; border: 0; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; }
  .note { padding: 12px; border-radius: 6px; background: #fdecee; color: #8a0f24; font-size: 14px; margin-top: 12px; }
  .ok { background: #e8f1ff; color: #12306b; }
</style>
</head>
<body>
<main>
  <h1>Create the first admin</h1>
  <?php if ($disabled): ?>
    <p class="note">The installer is disabled. Set a real <code>setup_token</code> in <code>api/config.php</code> to use it.</p>
  <?php elseif ($done): ?>
    <p class="note ok">Admin created. Sign in at <a href="/admin">/admin</a>, then delete <code>api/install.php</code> from the server.</p>
  <?php elseif ($hasAdmin): ?>
    <p class="note">An admin already exists. Delete <code>api/install.php</code> from the server.</p>
  <?php else: ?>
    <?php if ($message): ?><p class="note"><?= $h($message) ?></p><?php endif; ?>
    <form method="post" autocomplete="off">
      <label for="token">Setup token (from config.php)</label>
      <input id="token" name="token" type="password" required>
      <label for="name">Full name</label>
      <input id="name" name="name" required maxlength="100">
      <label for="email">Email</label>
      <input id="email" name="email" type="email" required maxlength="190">
      <label for="password">Password (min. 10 characters)</label>
      <input id="password" name="password" type="password" required minlength="10" autocomplete="new-password">
      <button type="submit">Create admin</button>
    </form>
  <?php endif; ?>
</main>
</body>
</html>
