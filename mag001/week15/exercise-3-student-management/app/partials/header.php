<?php
/** @var string $title */
$flash = take_flash();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($title ?? 'Student Management System') ?> — SMS</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
<header class="topbar">
    <div class="wrap topbar-inner">
        <a class="logo" href="index.php">
            <span class="logo-mark">SMS</span>
            <span>Student Management</span>
        </a>
        <nav class="topnav">
            <a href="index.php">Students</a>
            <a class="btn btn-primary btn-sm" href="add.php">+ Add student</a>
        </nav>
    </div>
</header>

<main class="wrap">
    <?php if ($flash): ?>
        <div class="flash flash-<?= e($flash['type']) ?>" role="status">
            <?= e($flash['message']) ?>
        </div>
    <?php endif; ?>
