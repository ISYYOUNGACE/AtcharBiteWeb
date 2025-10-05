<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

include 'config.php';

$database = new Database();
$db = $database->getConnection();

$action = $_GET['action'] ?? '';

switch($action) {
    case 'register':
        registerUser($db);
        break;
    case 'login':
        loginUser($db);
        break;
    case 'get_products':
        getProducts($db);
        break;
    case 'place_order':
        placeOrder($db);
        break;
    case 'get_orders':
        getOrders($db);
        break;
    case 'get_customer_orders':
        getCustomerOrders($db);
        break;
    case 'update_order_status':
        updateOrderStatus($db);
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

function registerUser($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Check if user already exists
    $checkQuery = "SELECT id FROM users WHERE email = :email";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(":email", $data['email']);
    $checkStmt->execute();
    
    if($checkStmt->rowCount() > 0) {
        echo json_encode(['success' => false, 'message' => 'User already exists with this email']);
        return;
    }
    
    $query = "INSERT INTO users SET username=:username, email=:email, phone=:phone, password=:password, is_admin=:is_admin";
    $stmt = $db->prepare($query);
    
    $password_hash = password_hash($data['password'], PASSWORD_DEFAULT);
    $is_admin = $data['isAdmin'] ? 1 : 0;
    
    $stmt->bindParam(":username", $data['username']);
    $stmt->bindParam(":email", $data['email']);
    $stmt->bindParam(":phone", $data['phone']);
    $stmt->bindParam(":password", $password_hash);
    $stmt->bindParam(":is_admin", $is_admin);
    
    if($stmt->execute()) {
        // Get the inserted user
        $userId = $db->lastInsertId();
        $userQuery = "SELECT id, username, email, phone, is_admin FROM users WHERE id = :id";
        $userStmt = $db->prepare($userQuery);
        $userStmt->bindParam(":id", $userId);
        $userStmt->execute();
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true, 
            'message' => 'User registered successfully',
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'phone' => $user['phone'],
                'isAdmin' => (bool)$user['is_admin']
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
}

function loginUser($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Check for admin login
    if($data['email'] === 'isyyoungace@gmail.com' && $data['password'] === 'Thebabyboii@03') {
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => 0,
                'username' => 'Admin',
                'email' => 'isyyoungace@gmail.com',
                'isAdmin' => true
            ]
        ]);
        return;
    }
    
    $query = "SELECT id, username, email, phone, password, is_admin FROM users WHERE email = :email";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $data['email']);
    $stmt->execute();
    
    if($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if(password_verify($data['password'], $user['password'])) {
            echo json_encode([
                'success' => true,
                'user' => [
                    'id' => $user['id'],
                    'username' => $user['username'],
                    'email' => $user['email'],
                    'phone' => $user['phone'],
                    'isAdmin' => (bool)$user['is_admin']
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid password']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }
}

function getProducts($db) {
    $query = "SELECT p.*, ps.size, ps.price 
              FROM products p 
              LEFT JOIN product_sizes ps ON p.id = ps.product_id 
              ORDER BY p.id, ps.size";
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $products = [];
    while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $productId = $row['id'];
        if(!isset($products[$productId])) {
            $products[$productId] = [
                'id' => $row['id'],
                'name' => $row['name'],
                'description' => $row['description'],
                'image_url' => $row['image_url'],
                'sizes' => []
            ];
        }
        $products[$productId]['sizes'][] = [
            'size' => $row['size'],
            'price' => $row['price']
        ];
    }
    
    echo json_encode(['success' => true, 'products' => array_values($products)]);
}

function placeOrder($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        $db->beginTransaction();
        
        // Insert order
        $orderQuery = "INSERT INTO orders SET 
                      customer_id=:customer_id, 
                      customer_name=:customer_name, 
                      customer_email=:customer_email, 
                      customer_phone=:customer_phone, 
                      total_amount=:total_amount,
                      status='pending',
                      progress='ordered'";
        
        $orderStmt = $db->prepare($orderQuery);
        $orderStmt->bindParam(":customer_id", $data['customer_id']);
        $orderStmt->bindParam(":customer_name", $data['customer_name']);
        $orderStmt->bindParam(":customer_email", $data['customer_email']);
        $orderStmt->bindParam(":customer_phone", $data['customer_phone']);
        $orderStmt->bindParam(":total_amount", $data['total_amount']);
        $orderStmt->execute();
        
        $orderId = $db->lastInsertId();
        
        // Insert order items
        $itemQuery = "INSERT INTO order_items SET 
                     order_id=:order_id, 
                     product_id=:product_id, 
                     product_name=:product_name, 
                     size=:size, 
                     price=:price, 
                     quantity=:quantity";
        
        $itemStmt = $db->prepare($itemQuery);
        
        foreach($data['items'] as $item) {
            $itemStmt->bindParam(":order_id", $orderId);
            $itemStmt->bindParam(":product_id", $item['id']);
            $itemStmt->bindParam(":product_name", $item['name']);
            $itemStmt->bindParam(":size", $item['size']);
            $itemStmt->bindParam(":price", $item['price']);
            $itemStmt->bindParam(":quantity", $item['quantity']);
            $itemStmt->execute();
        }
        
        $db->commit();
        echo json_encode(['success' => true, 'order_id' => $orderId, 'message' => 'Order placed successfully']);
        
    } catch(Exception $e) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => 'Order failed: ' . $e->getMessage()]);
    }
}

function getOrders($db) {
    $query = "SELECT o.*, 
                     GROUP_CONCAT(CONCAT(oi.product_name, ' (', oi.size, ') x', oi.quantity) SEPARATOR ', ') as items_description
              FROM orders o 
              LEFT JOIN order_items oi ON o.id = oi.order_id 
              GROUP BY o.id 
              ORDER BY o.order_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get order items for each order
    foreach($orders as &$order) {
        $itemsQuery = "SELECT * FROM order_items WHERE order_id = :order_id";
        $itemsStmt = $db->prepare($itemsQuery);
        $itemsStmt->bindParam(":order_id", $order['id']);
        $itemsStmt->execute();
        $order['items'] = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    echo json_encode(['success' => true, 'orders' => $orders]);
}

function getCustomerOrders($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    $email = $data['email'];
    
    $query = "SELECT o.* FROM orders o WHERE o.customer_email = :email ORDER BY o.order_date DESC";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $email);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get order items for each order
    foreach($orders as &$order) {
        $itemsQuery = "SELECT * FROM order_items WHERE order_id = :order_id";
        $itemsStmt = $db->prepare($itemsQuery);
        $itemsStmt->bindParam(":order_id", $order['id']);
        $itemsStmt->execute();
        $order['items'] = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    echo json_encode(['success' => true, 'orders' => $orders]);
}

function updateOrderStatus($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $query = "UPDATE orders SET status=:status, progress=:progress WHERE id=:order_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":status", $data['status']);
    $stmt->bindParam(":progress", $data['progress']);
    $stmt->bindParam(":order_id", $data['order_id']);
    
    if($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Order status updated']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update order status']);
    }
}
?>