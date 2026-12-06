<?php
require_once 'koneksi.php';

$_SESSION = [];
session_destroy();

echo json_encode([
    'status' => 'success',
    'message' => 'Berhasil keluar dari akun'
]);
?>