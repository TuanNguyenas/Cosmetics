## Cart Products API Documentation

---

### Create Cart Product

**Endpoint:**  
`POST /api/v1/cart-products`

#### Request Body

```json
{
  "productId": 3,
  "quantity": 9,
  "cartToken": "token1"
}
```

#### Responses

- **Success**
  - Status: `200 OK`
  - Body:
    ```json
    {
      "message": null
    }
    ```

- **Error**
  - Status: `500 Internal Server Error`
  - Body:
    ```json
    {
      "message": "error"
    }
    ```

- **Example: Cart Product Already Exists**
  - Status: `500 Internal Server Error`
  - Body:
    ```json
    {
      "timestamp": "2025-09-26T10:34:27.963+00:00",
      "status": 500,
      "error": "Internal Server Error",
      "trace": "java.lang.IllegalArgumentException: Cart product already exists.\n\tat com.cosmetics.service.CartProductService.createCartProduct(CartProductService.java:42)\n\t...",
      "message": "Cart product already exists.",
      "path": "/api/v1/cart-products"
    }
    ```

---

### Get Cart Products

**Endpoint:**  
`GET /api/v1/cart-products`

#### Request Parameters

- `cartToken`: `String`

#### Responses

- **Success**
  - Status: `200 OK`
  - Body:
    ```json
    {
      "1": {
        "id": 1,
        "quantity": 99,
        "availableQuantity": 0,
        "product": {
          "productId": 2,
          "name": "Kem dưỡng ẩm Hydro Boost",
          "description": "Kem dưỡng ẩm cung cấp nước cho da khô, kết cấu nhẹ, thấm nhanh.",
          "brand": "Neutrogena",
          "price": 250000.00,
          "createAt": "2025-09-21T06:03:54",
          "updateAt": "2025-09-21T06:03:54",
          "totalQuantity": 80,
          "remainingQuantity": 75,
          "pendingQuantity": 5
        },
        "cartToken": "token2",
        "userId": null
      },
      "2": {
        "id": 2,
        "quantity": 9,
        "availableQuantity": 0,
        "product": {
          "productId": 1,
          "name": "Son môi Rouge Velvet Ink",
          "description": "Son lì lâu trôi với màu sắc tươi tắn, phù hợp trang điểm hàng ngày.",
          "brand": "Maybelline",
          "price": 199000.00,
          "createAt": "2025-09-21T06:03:54",
          "updateAt": "2025-09-21T06:03:54",
          "totalQuantity": 100,
          "remainingQuantity": 90,
          "pendingQuantity": 10
        },
        "cartToken": "token2",
        "userId": null
      }
    }
    ```

- **Error**
  - Status: `500 Internal Server Error`
  - Body:
    ```json
    {
      "message": "error"
    }
    ```

### Create Order

**Endpoint:**  
`Post /api/v1/payment/orders`

#### Request Parameters

#### Body
- With carToken:
```json
  {
    "paymentMethod": "E_WALLET",
    "customerName": "Nguyen Van A",
    "customerPhone": "0111111111",
    "customerEmail": "A1@gmail.com",
    "shippingAddress": "123 avc",
    "cartToken": "token1"
  }
```
- With userId:
```json
  {
    "paymentMethod": "E_WALLET",
    "customerName": "Nguyen Van A",
    "customerPhone": "0111111111",
    "customerEmail": "A1@gmail.com",
    "shippingAddress": "123 avc",
    "userId": 18
  }
```

#### Responses

- **Success**
  - Status: `200 OK`
  - Body:
    + With cartToken:
```json

    {
      "data": {
        "id": 1,
        "orderNumber": "ORD202511040001",
        "userId": null,
        "customerName": "Nguyen Van A",
        "customerPhone": "0111111111",
        "customerEmail": "A1@gmail.com",
        "shippingAddress": "123 avc",
        "totalAmount": 597000.00,
        "shippingFee": 30000.00,
        "transactionFee": 5000.0,
        "finalAmount": 632000.00,
        "paymentMethod": "E_WALLET",
        "paymentMethodDisplayName": "Ví điện tử",
        "status": "PENDING",
        "statusDisplayName": "Chờ xử lý",
        "notes": null,
        "items": [
          {
            "id": 1,
            "productId": 1,
            "productName": "Son môi Rouge Velvet Ink",
            "productImage": null,
            "quantity": 3,
            "unitPrice": 199000.00,
            "totalPrice": 597000.00
          }
        ],
        "createdAt": "2025-11-04T12:39:07.787591",
        "updatedAt": "2025-11-04T12:39:07.787654"
      },
      "success": true,
      "message": "Tạo đơn hàng thành công"
    }
```

      + With userId:
```json

  {
    "data": {
      "id": 5,
      "orderNumber": "ORD202511040002",
      "userId": 18,
      "customerName": "Nguyen Van A",
      "customerPhone": "0111111111",
      "customerEmail": "A1@gmail.com",
      "shippingAddress": "123 avc",
      "totalAmount": 0,
      "shippingFee": 30000.00,
      "transactionFee": 5000.0,
      "finalAmount": 35000.00,
      "paymentMethod": "E_WALLET",
      "paymentMethodDisplayName": "Ví điện tử",
      "status": "PENDING",
      "statusDisplayName": "Chờ xử lý",
      "notes": null,
      "items": [],
      "createdAt": "2025-11-04T12:51:34.970002",
      "updatedAt": "2025-11-04T12:51:34.970037"
    },
    "success": true,
    "message": "Tạo đơn hàng thành công"
  }
```

- **Error**
  - Status: `500 Internal Server Error`
  - Body:
    ```json
    {
      "message": "error"
    }
    ```
