"""
Ejecutar: python seed.py
Crea datos de prueba: admin, categorías, productos.
"""
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from slugify import slugify
import uuid

from app.core.config import settings
from app.core.security import hash_password
from app.core.database import Base
from app.models.user import User, UserRole
from app.models.product import Category, Product, ProductImage, ProductVariant
from app.models.inventory import Inventory

engine = create_async_engine(settings.DATABASE_URL_ASYNC)
Session = async_sessionmaker(engine, expire_on_commit=False)


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with Session() as db:
        # Admin
        admin = User(
            email="admin@myxto.co",
            hashed_password=hash_password("Admin123!"),
            first_name="Admin",
            last_name="MYXTO",
            role=UserRole.SUPERADMIN,
            is_active=True,
            is_verified=True,
        )
        db.add(admin)

        # Categorías
        cats = [
            Category(name="Camisetas", slug="camisetas", description="Camisetas premium para hombre y mujer"),
            Category(name="Hoodies", slug="hoodies", description="Sudaderas y hoodies"),
            Category(name="Accesorios", slug="accesorios", description="Gorras, bolsos y más"),
            Category(name="Edición Limitada", slug="edicion-limitada", description="Drops exclusivos"),
        ]
        for cat in cats:
            db.add(cat)
        await db.flush()

        # Productos
        products_data = [
            {
                "name": "Camiseta MYXTO Essential Black",
                "description": "Camiseta 100% algodón peinado 180g. Corte regular. Cuello redondo reforzado. Diseño minimal exclusivo MYXTO.",
                "short_description": "Esencial. Atemporal. Perfecta.",
                "price": 89900,
                "compare_price": 119900,
                "category": cats[0],
                "is_featured": True,
                "sku": "MX-ESS-BLK-001",
                "tags": ["esencial", "negro", "unisex"],
            },
            {
                "name": "Camiseta MYXTO Gold Edition",
                "description": "Camiseta premium con serigrafía dorada. Edición especial con logotipo MYXTO en relieve. Material: 95% algodón / 5% elastano.",
                "short_description": "La camiseta que define la marca.",
                "price": 129900,
                "compare_price": 159900,
                "category": cats[0],
                "is_featured": True,
                "sku": "MX-GLD-001",
                "tags": ["premium", "dorado", "edición especial"],
            },
            {
                "name": "Hoodie MYXTO Oversized",
                "description": "Hoodie oversized en fleece 320g. Capucha ajustable, bolsillo canguro. Estampado MYXTO en el pecho.",
                "short_description": "Comfort redefinido.",
                "price": 199900,
                "compare_price": 249900,
                "category": cats[1],
                "is_featured": True,
                "sku": "MX-HDS-OVR-001",
                "tags": ["hoodie", "oversized", "invierno"],
            },
            {
                "name": "Camiseta MYXTO Minimal White",
                "description": "La clásica blanca con logo pequeño MYXTO. Para quien entiende que menos es más.",
                "short_description": "Menos es más.",
                "price": 79900,
                "compare_price": 99900,
                "category": cats[0],
                "is_featured": False,
                "sku": "MX-MIN-WHT-001",
                "tags": ["blanca", "minimal", "clásica"],
            },
            {
                "name": "Camiseta MYXTO Drop 001",
                "description": "Primer drop limitado de MYXTO. Solo 100 unidades. Diseño exclusivo con serigrafía de alta calidad.",
                "short_description": "Solo 100 unidades.",
                "price": 179900,
                "compare_price": None,
                "category": cats[3],
                "is_featured": True,
                "sku": "MX-DRP-001",
                "tags": ["limitado", "drop", "coleccionable"],
            },
        ]

        sizes = ["XS", "S", "M", "L", "XL", "XXL"]
        colors_black = [{"color": "Negro", "color_hex": "#0A0A0A"}]
        colors_white = [{"color": "Blanco", "color_hex": "#FFFFFF"}]
        colors_multi = [
            {"color": "Negro", "color_hex": "#0A0A0A"},
            {"color": "Blanco", "color_hex": "#FFFFFF"},
            {"color": "Gris", "color_hex": "#6B6B6B"},
        ]

        for i, pd in enumerate(products_data):
            cat = pd.pop("category")
            product = Product(
                slug=slugify(pd["name"]),
                category_id=cat.id,
                **{k: v for k, v in pd.items() if k not in ("tags",)},
                tags=pd.get("tags", []),
                is_active=True,
            )
            db.add(product)
            await db.flush()

            colors = colors_multi if i < 3 else colors_black
            for color in colors:
                for size in sizes:
                    variant = ProductVariant(
                        product_id=product.id,
                        size=size,
                        color=color["color"],
                        color_hex=color["color_hex"],
                        stock=10,
                        sku=f"{product.sku}-{size[:1]}-{color['color'][:3].upper()}",
                    )
                    db.add(variant)

            inventory = Inventory(product_id=product.id, quantity=60, low_stock_threshold=5)
            db.add(inventory)

        await db.commit()
        print("✓ Seed completado exitosamente")
        print("  Admin: admin@myxto.co / Admin123!")


if __name__ == "__main__":
    asyncio.run(seed())
