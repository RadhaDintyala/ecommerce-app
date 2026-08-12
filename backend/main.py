from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any

app = FastAPI(
    title="E-Commerce CRUD API",
    description="A simple, beginner-friendly API to demonstrate GET, POST, PUT, and DELETE requests.",
    version="1.0.0"
)

# Configure CORS (Cross-Origin Resource Sharing)
# This allows our React frontend running on a different port (usually 5173) to communicate with this backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local testing. In production, specify actual URLs.
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Allows all headers
)

# Pydantic models for request and response validation
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, description="Name of the product")
    price: float = Field(..., gt=0, description="Price of the product, must be greater than zero")
    category: str = Field(..., min_length=1, description="Category of the product")
    description: str = Field(..., min_length=1, description="Detailed description of the product")

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int

# In-memory "database" (initial sample products)
products_db: List[Dict[str, Any]] = [
    {
        "id": 1,
        "name": "Wireless Noise-Canceling Headphones",
        "price": 199.99,
        "category": "Electronics",
        "description": "Premium over-ear wireless headphones with active noise cancellation, Bluetooth 5.2, and a 30-hour battery life."
    },
    {
        "id": 2,
        "name": "Minimalist Leather Wallet",
        "price": 45.00,
        "category": "Accessories",
        "description": "Slim, genuine top-grain leather wallet featuring RFID blocking technology and slots for up to 8 cards."
    },
    {
        "id": 3,
        "name": "Stainless Steel Water Bottle",
        "price": 28.50,
        "category": "Home & Outdoor",
        "description": "Double-walled vacuum insulated water bottle (32 oz) that keeps drinks cold for 24 hours or hot for 12 hours."
    }
]

# Track the next ID to generate (starts at 4 because we have 3 sample products)
next_product_id = 4


@app.get("/", status_code=status.HTTP_200_OK)
def read_root():
    """
    GET /
    Returns a simple welcome message to verify the backend is running.
    """
    return {
        "message": "Welcome to the E-Commerce CRUD API!",
        "status": "Online",
        "documentation": "/docs"
    }


@app.get("/products", response_model=List[ProductResponse], status_code=status.HTTP_200_OK)
def get_products():
    """
    GET /products
    Retrieves and returns all products stored in memory.
    """
    return products_db


@app.get("/products/{product_id}", response_model=ProductResponse, status_code=status.HTTP_200_OK)
def get_product(product_id: int):
    """
    GET /products/{product_id}
    Retrieves a single product by its ID.
    Raises a 404 error if the product is not found.
    """
    for product in products_db:
        if product["id"] == product_id:
            return product
    
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Product with ID {product_id} not found"
    )


@app.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: ProductCreate):
    """
    POST /products
    Accepts new product details, generates a unique ID, saves it in memory,
    and returns the created product with a 201 Created status.
    """
    global next_product_id
    
    # Convert Pydantic object to dictionary and add the generated ID
    new_product = product.model_dump()
    new_product["id"] = next_product_id
    
    # Save in memory
    products_db.append(new_product)
    
    # Increment next_product_id for future creations
    next_product_id += 1
    
    return new_product


@app.put("/products/{product_id}", response_model=ProductResponse, status_code=status.HTTP_200_OK)
def update_product(product_id: int, updated_product: ProductCreate):
    """
    PUT /products/{product_id}
    Accepts updated product details, matches the product by ID,
    updates its values, and returns the updated product.
    Raises a 404 error if the product does not exist.
    """
    for index, product in enumerate(products_db):
        if product["id"] == product_id:
            # Create the updated product dictionary preserving the ID
            new_data = updated_product.model_dump()
            new_data["id"] = product_id
            
            # Replace the old product
            products_db[index] = new_data
            return new_data
            
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Product with ID {product_id} not found"
    )


@app.delete("/products/{product_id}", status_code=status.HTTP_200_OK)
def delete_product(product_id: int):
    """
    DELETE /products/{product_id}
    Deletes the product matching the provided ID from memory.
    Raises a 404 error if the product does not exist.
    """
    for index, product in enumerate(products_db):
        if product["id"] == product_id:
            del products_db[index]
            return {
                "message": f"Product with ID {product_id} has been successfully deleted.",
                "deleted_id": product_id
            }
            
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Product with ID {product_id} not found"
    )
