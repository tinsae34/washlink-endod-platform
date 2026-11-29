"""
Demo Data Seeder Script
Creates sample subscription packages and premium service providers for testing.

Run with: python seed_demo_data.py
"""
import asyncio
from datetime import datetime, timedelta
from database import init_db

async def seed_subscription_packages():
    """Create demo subscription packages"""
    from models.mongo_models import SubscriptionPackage
    
    packages = [
        {
            "name": "Starter",
            "description": "Perfect for small laundry businesses just getting started",
            "price": 500.0,
            "currency": "ETB",
            "duration_days": 30,
            "max_daily_orders": 25,
            "max_employees": 2,
            "service_radius_km": 10.0,
            "priority_level": 1,
            "commission_rate": 0.20,
            "provider_share": 0.80,
            "has_analytics": False,
            "has_priority_support": False,
            "has_featured_listing": False,
            "has_express_service": False,
            "has_bulk_orders": False,
            "has_api_access": False,
            "is_active": True,
            "is_popular": False,
        },
        {
            "name": "Professional",
            "description": "Ideal for growing laundry businesses with moderate volume",
            "price": 1500.0,
            "currency": "ETB",
            "duration_days": 30,
            "max_daily_orders": 75,
            "max_employees": 5,
            "service_radius_km": 20.0,
            "priority_level": 2,
            "commission_rate": 0.15,
            "provider_share": 0.85,
            "has_analytics": True,
            "has_priority_support": False,
            "has_featured_listing": True,
            "has_express_service": True,
            "has_bulk_orders": False,
            "has_api_access": False,
            "is_active": True,
            "is_popular": True,
        },
        {
            "name": "Enterprise",
            "description": "For established laundry chains and high-volume operations",
            "price": 3500.0,
            "currency": "ETB",
            "duration_days": 30,
            "max_daily_orders": 200,
            "max_employees": 20,
            "service_radius_km": 50.0,
            "priority_level": 3,
            "commission_rate": 0.10,
            "provider_share": 0.90,
            "has_analytics": True,
            "has_priority_support": True,
            "has_featured_listing": True,
            "has_express_service": True,
            "has_bulk_orders": True,
            "has_api_access": True,
            "is_active": True,
            "is_popular": False,
        },
    ]
    
    created_packages = []
    for pkg_data in packages:
        existing = await SubscriptionPackage.find_one({"name": pkg_data["name"]})
        if existing:
            print(f"  -> Package '{pkg_data['name']}' already exists, skipping.")
            created_packages.append(existing)
        else:
            package = SubscriptionPackage(**pkg_data)
            await package.insert()
            print(f"  ✅ Created package: {pkg_data['name']}")
            created_packages.append(package)
    
    return created_packages


async def seed_premium_providers(packages):
    """Create demo premium service providers"""
    from models.mongo_models import PremiumServiceProvider, ServiceOffering, ProviderSubscription
    
    providers_data = [
        {
            "company_name": "Sparkle Clean Laundry",
            "trade_name": "Sparkle Clean",
            "tax_id": "TAX-001-2024",
            "business_license_number": "BL-ADDIS-00123",
            "contact_person_name": "Abebe Bekele",
            "contact_person_phone": "+251911111111",
            "contact_person_email": "abebe@sparkleclean.et",
            "contact_person_role": "Owner",
            "company_phone": "+251111111111",
            "company_email": "info@sparkleclean.et",
            "website": "https://sparkleclean.et",
            "address": "Bole Road, Near Atlas Hotel",
            "city": "Addis Ababa",
            "sub_city": "Bole",
            "latitude": 9.0054,
            "longitude": 38.7636,
            "service_radius": 15.0,
            "washing_machines_count": 10,
            "has_industrial_machines": True,
            "has_dryer": True,
            "has_iron": True,
            "has_dry_cleaning": True,
            "has_express_service": True,
            "max_daily_orders": 100,
            "employees_count": 8,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": datetime.utcnow() + timedelta(days=60),
            "monetization_type": "subscription",
            "rating": 4.8,
            "total_orders_completed": 1250,
            "total_revenue": 875000.0,
            "description": "Premium laundry service with 10+ years of experience. We offer same-day delivery and eco-friendly washing solutions.",
            "priority_level": 3,
            "commission_rate": 0.10,
            "services": [
                ServiceOffering(
                    service_type="Machine Wash",
                    name="Standard Wash",
                    description="Regular machine wash for everyday clothes",
                    price=50.0,
                    currency="ETB",
                    estimated_duration_minutes=60,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Premium Laundry Service",
                    name="Premium Wash & Iron",
                    description="Delicate wash with professional ironing",
                    price=120.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="By Hand Wash",
                    name="Hand Wash Delicates",
                    description="Gentle hand wash for sensitive fabrics",
                    price=80.0,
                    currency="ETB",
                    estimated_duration_minutes=90,
                    is_active=True
                ),
            ]
        },
        {
            "company_name": "Quick Wash Express",
            "trade_name": "Quick Wash",
            "tax_id": "TAX-002-2024",
            "business_license_number": "BL-ADDIS-00456",
            "contact_person_name": "Sara Tadesse",
            "contact_person_phone": "+251922222222",
            "contact_person_email": "sara@quickwash.et",
            "contact_person_role": "Manager",
            "company_phone": "+251112222222",
            "company_email": "contact@quickwash.et",
            "website": "https://quickwash.et",
            "address": "Kazanchis, Near Sheraton",
            "city": "Addis Ababa",
            "sub_city": "Kirkos",
            "latitude": 9.0192,
            "longitude": 38.7525,
            "service_radius": 12.0,
            "washing_machines_count": 6,
            "has_industrial_machines": True,
            "has_dryer": True,
            "has_iron": True,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 60,
            "employees_count": 5,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": datetime.utcnow() + timedelta(days=45),
            "monetization_type": "subscription",
            "rating": 4.5,
            "total_orders_completed": 680,
            "total_revenue": 340000.0,
            "description": "Fast and reliable laundry service. Specializing in express delivery within 4 hours.",
            "priority_level": 2,
            "commission_rate": 0.15,
            "services": [
                ServiceOffering(
                    service_type="Machine Wash",
                    name="Express Wash",
                    description="4-hour turnaround wash service",
                    price=75.0,
                    currency="ETB",
                    estimated_duration_minutes=45,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Machine Wash",
                    name="Regular Wash",
                    description="Next-day standard wash",
                    price=45.0,
                    currency="ETB",
                    estimated_duration_minutes=60,
                    is_active=True
                ),
            ]
        },
        {
            "company_name": "Green Leaf Cleaning",
            "trade_name": "Green Leaf",
            "tax_id": "TAX-003-2024",
            "business_license_number": "BL-ADDIS-00789",
            "contact_person_name": "Yohannes Girma",
            "contact_person_phone": "+251933333333",
            "contact_person_email": "yohannes@greenleaf.et",
            "contact_person_role": "CEO",
            "company_phone": "+251113333333",
            "company_email": "hello@greenleaf.et",
            "website": "https://greenleaf.et",
            "address": "CMC Road, Near St. Michael Church",
            "city": "Addis Ababa",
            "sub_city": "Yeka",
            "latitude": 9.0403,
            "longitude": 38.8014,
            "service_radius": 20.0,
            "washing_machines_count": 4,
            "has_industrial_machines": False,
            "has_dryer": True,
            "has_iron": True,
            "has_dry_cleaning": False,
            "has_express_service": False,
            "max_daily_orders": 40,
            "employees_count": 3,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.2,
            "total_orders_completed": 320,
            "total_revenue": 128000.0,
            "description": "Eco-friendly cleaning services using organic products. Home cleaning and laundry specialists.",
            "priority_level": 1,
            "commission_rate": 0.15,
            "services": [
                ServiceOffering(
                    service_type="Home Cleaning",
                    name="Eco Home Clean",
                    description="Full home cleaning with organic products",
                    price=350.0,
                    currency="ETB",
                    estimated_duration_minutes=180,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="By Hand Wash",
                    name="Eco Laundry",
                    description="Organic hand wash for sensitive fabrics",
                    price=65.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
            ]
        },
        # ============ COMMISSION-BASED PROVIDERS - VARIOUS CLEANING SERVICES ============
        # Car Wash Provider
        {
            "company_name": "Bole Auto Spa",
            "trade_name": "Bole Auto Spa",
            "tax_id": "TAX-004-2024",
            "business_license_number": "BL-ADDIS-01001",
            "contact_person_name": "Henok Assefa",
            "contact_person_phone": "+251944444444",
            "contact_person_email": "henok@boleautospa.et",
            "contact_person_role": "Owner",
            "company_phone": "+251114444444",
            "company_email": "info@boleautospa.et",
            "website": "https://boleautospa.et",
            "address": "Bole Medhanialem, Behind Edna Mall",
            "city": "Addis Ababa",
            "sub_city": "Bole",
            "latitude": 9.0127,
            "longitude": 38.7891,
            "service_radius": 15.0,
            "washing_machines_count": 0,
            "has_industrial_machines": True,
            "has_dryer": False,
            "has_iron": False,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 50,
            "employees_count": 8,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.6,
            "total_orders_completed": 890,
            "total_revenue": 445000.0,
            "description": "Premium car wash and detailing services. We come to your location or you can visit our facility.",
            "priority_level": 2,
            "commission_rate": 0.12,
            "services": [
                ServiceOffering(
                    service_type="Car Wash",
                    name="Basic Car Wash",
                    description="Exterior wash with hand dry",
                    price=150.0,
                    currency="ETB",
                    estimated_duration_minutes=30,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Car Wash",
                    name="Full Detail Wash",
                    description="Interior & exterior deep clean with wax",
                    price=450.0,
                    currency="ETB",
                    estimated_duration_minutes=90,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Car Wash",
                    name="Interior Deep Clean",
                    description="Full interior vacuum, shampoo & sanitize",
                    price=350.0,
                    currency="ETB",
                    estimated_duration_minutes=60,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Car Wash",
                    name="Mobile Car Wash",
                    description="We come to your location - basic wash",
                    price=200.0,
                    currency="ETB",
                    estimated_duration_minutes=45,
                    is_active=True
                ),
            ]
        },
        # Home Cleaning Provider
        {
            "company_name": "Addis Home Care",
            "trade_name": "Addis Home Care",
            "tax_id": "TAX-005-2024",
            "business_license_number": "BL-ADDIS-01002",
            "contact_person_name": "Meron Tadesse",
            "contact_person_phone": "+251955555555",
            "contact_person_email": "meron@addishomecare.et",
            "contact_person_role": "Manager",
            "company_phone": "+251115555555",
            "company_email": "book@addishomecare.et",
            "website": "https://addishomecare.et",
            "address": "Kazanchis, Near Hilton Hotel",
            "city": "Addis Ababa",
            "sub_city": "Kirkos",
            "latitude": 9.0192,
            "longitude": 38.7525,
            "service_radius": 25.0,
            "washing_machines_count": 0,
            "has_industrial_machines": False,
            "has_dryer": False,
            "has_iron": False,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 30,
            "employees_count": 15,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.7,
            "total_orders_completed": 1120,
            "total_revenue": 672000.0,
            "description": "Professional home cleaning services. Trained staff, quality products, and reliable service.",
            "priority_level": 2,
            "commission_rate": 0.10,
            "services": [
                ServiceOffering(
                    service_type="Home Cleaning",
                    name="Standard Home Clean",
                    description="Regular cleaning for 2-3 bedroom home",
                    price=400.0,
                    currency="ETB",
                    estimated_duration_minutes=180,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Home Cleaning",
                    name="Deep Home Clean",
                    description="Thorough deep cleaning including kitchen & bathrooms",
                    price=700.0,
                    currency="ETB",
                    estimated_duration_minutes=300,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Home Cleaning",
                    name="Move-In/Move-Out Clean",
                    description="Complete cleaning for moving",
                    price=1200.0,
                    currency="ETB",
                    estimated_duration_minutes=480,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Home Cleaning",
                    name="Kitchen Deep Clean",
                    description="Intensive kitchen cleaning & degreasing",
                    price=300.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
            ]
        },
        # Carpet & Upholstery Cleaning
        {
            "company_name": "Selam Carpet Cleaners",
            "trade_name": "Selam Carpets",
            "tax_id": "TAX-006-2024",
            "business_license_number": "BL-ADDIS-01003",
            "contact_person_name": "Solomon Bekele",
            "contact_person_phone": "+251966666666",
            "contact_person_email": "solomon@selamcarpets.et",
            "contact_person_role": "Owner",
            "company_phone": "+251116666666",
            "company_email": "clean@selamcarpets.et",
            "website": "",
            "address": "Megenagna, Near Total Gas Station",
            "city": "Addis Ababa",
            "sub_city": "Yeka",
            "latitude": 9.0227,
            "longitude": 38.8012,
            "service_radius": 20.0,
            "washing_machines_count": 0,
            "has_industrial_machines": True,
            "has_dryer": True,
            "has_iron": False,
            "has_dry_cleaning": True,
            "has_express_service": False,
            "max_daily_orders": 20,
            "employees_count": 6,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.4,
            "total_orders_completed": 456,
            "total_revenue": 364800.0,
            "description": "Specialized carpet and upholstery cleaning. We restore your carpets and furniture to like-new condition.",
            "priority_level": 1,
            "commission_rate": 0.12,
            "services": [
                ServiceOffering(
                    service_type="Carpet Cleaning",
                    name="Carpet Steam Clean",
                    description="Deep steam cleaning per square meter",
                    price=80.0,
                    currency="ETB",
                    estimated_duration_minutes=30,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Carpet Cleaning",
                    name="Rug Cleaning",
                    description="Traditional rug deep clean & restoration",
                    price=250.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Upholstery Cleaning",
                    name="Sofa Cleaning",
                    description="3-seater sofa deep clean",
                    price=400.0,
                    currency="ETB",
                    estimated_duration_minutes=90,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Upholstery Cleaning",
                    name="Mattress Cleaning",
                    description="Deep clean & sanitize mattress",
                    price=300.0,
                    currency="ETB",
                    estimated_duration_minutes=60,
                    is_active=True
                ),
            ]
        },
        # Office Cleaning Provider
        {
            "company_name": "Ethio Office Cleaners",
            "trade_name": "EOC Services",
            "tax_id": "TAX-007-2024",
            "business_license_number": "BL-ADDIS-01004",
            "contact_person_name": "Bethlehem Worku",
            "contact_person_phone": "+251977777777",
            "contact_person_email": "bethlehem@eocservices.et",
            "contact_person_role": "Operations Manager",
            "company_phone": "+251117777777",
            "company_email": "info@eocservices.et",
            "website": "https://eocservices.et",
            "address": "Mexico Square, Zequala Complex",
            "city": "Addis Ababa",
            "sub_city": "Lideta",
            "latitude": 9.0089,
            "longitude": 38.7401,
            "service_radius": 30.0,
            "washing_machines_count": 0,
            "has_industrial_machines": True,
            "has_dryer": False,
            "has_iron": False,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 15,
            "employees_count": 25,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.8,
            "total_orders_completed": 234,
            "total_revenue": 585000.0,
            "description": "Professional office and commercial cleaning. Serving businesses across Addis Ababa with trained staff.",
            "priority_level": 2,
            "commission_rate": 0.10,
            "services": [
                ServiceOffering(
                    service_type="Office Cleaning",
                    name="Daily Office Clean",
                    description="Regular daily office cleaning service",
                    price=500.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Office Cleaning",
                    name="Deep Office Clean",
                    description="Comprehensive office deep cleaning",
                    price=1500.0,
                    currency="ETB",
                    estimated_duration_minutes=360,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Office Cleaning",
                    name="Post-Construction Clean",
                    description="Cleaning after renovation or construction",
                    price=2500.0,
                    currency="ETB",
                    estimated_duration_minutes=480,
                    is_active=True
                ),
            ]
        },
        # Window Cleaning Specialist
        {
            "company_name": "Crystal Clear Windows",
            "trade_name": "Crystal Clear",
            "tax_id": "TAX-008-2024",
            "business_license_number": "BL-ADDIS-01005",
            "contact_person_name": "Kidus Alemayehu",
            "contact_person_phone": "+251988888888",
            "contact_person_email": "kidus@crystalclear.et",
            "contact_person_role": "Owner",
            "company_phone": "+251118888888",
            "company_email": "shine@crystalclear.et",
            "website": "",
            "address": "Sarbet, Near Friendship Park",
            "city": "Addis Ababa",
            "sub_city": "Nifas Silk-Lafto",
            "latitude": 8.9806,
            "longitude": 38.7578,
            "service_radius": 25.0,
            "washing_machines_count": 0,
            "has_industrial_machines": False,
            "has_dryer": False,
            "has_iron": False,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 12,
            "employees_count": 8,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.5,
            "total_orders_completed": 189,
            "total_revenue": 170100.0,
            "description": "Professional window cleaning for homes and buildings. Safe equipment for high-rise cleaning.",
            "priority_level": 1,
            "commission_rate": 0.15,
            "services": [
                ServiceOffering(
                    service_type="Window Cleaning",
                    name="Residential Windows",
                    description="Home window cleaning (per window)",
                    price=30.0,
                    currency="ETB",
                    estimated_duration_minutes=15,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Window Cleaning",
                    name="Commercial Windows",
                    description="Office building window cleaning (per floor)",
                    price=800.0,
                    currency="ETB",
                    estimated_duration_minutes=180,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Window Cleaning",
                    name="High-Rise Cleaning",
                    description="Professional high-rise window cleaning",
                    price=1500.0,
                    currency="ETB",
                    estimated_duration_minutes=240,
                    is_active=True
                ),
            ]
        },
        # Dry Cleaning & Garment Care
        {
            "company_name": "Habesha Dry Cleaners",
            "trade_name": "Habesha DC",
            "tax_id": "TAX-009-2024",
            "business_license_number": "BL-ADDIS-01006",
            "contact_person_name": "Rahel Tesfaye",
            "contact_person_phone": "+251999999999",
            "contact_person_email": "rahel@habeshadc.et",
            "contact_person_role": "Manager",
            "company_phone": "+251119999999",
            "company_email": "care@habeshadc.et",
            "website": "https://habeshadc.et",
            "address": "Gerji, Near Imperial Hotel",
            "city": "Addis Ababa",
            "sub_city": "Bole",
            "latitude": 9.0012,
            "longitude": 38.8123,
            "service_radius": 18.0,
            "washing_machines_count": 5,
            "has_industrial_machines": True,
            "has_dryer": True,
            "has_iron": True,
            "has_dry_cleaning": True,
            "has_express_service": True,
            "max_daily_orders": 60,
            "employees_count": 12,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.9,
            "total_orders_completed": 2340,
            "total_revenue": 1170000.0,
            "description": "Premium dry cleaning and garment care. Specialists in traditional Ethiopian clothing and formal wear.",
            "priority_level": 3,
            "commission_rate": 0.08,
            "services": [
                ServiceOffering(
                    service_type="Dry Cleaning",
                    name="Suit Dry Clean",
                    description="Professional suit dry cleaning",
                    price=200.0,
                    currency="ETB",
                    estimated_duration_minutes=1440,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Dry Cleaning",
                    name="Dress Dry Clean",
                    description="Formal dress dry cleaning",
                    price=180.0,
                    currency="ETB",
                    estimated_duration_minutes=1440,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Dry Cleaning",
                    name="Habesha Kemis Clean",
                    description="Traditional Ethiopian dress care",
                    price=350.0,
                    currency="ETB",
                    estimated_duration_minutes=2880,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Dry Cleaning",
                    name="Wedding Dress Clean",
                    description="Bridal gown cleaning & preservation",
                    price=800.0,
                    currency="ETB",
                    estimated_duration_minutes=4320,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Premium Laundry Service",
                    name="Express Shirt Service",
                    description="Same-day shirt wash & iron",
                    price=50.0,
                    currency="ETB",
                    estimated_duration_minutes=240,
                    is_active=True
                ),
            ]
        },
        # Pool & Outdoor Cleaning
        {
            "company_name": "Aqua Clean Ethiopia",
            "trade_name": "Aqua Clean",
            "tax_id": "TAX-010-2024",
            "business_license_number": "BL-ADDIS-01007",
            "contact_person_name": "Ermias Kebede",
            "contact_person_phone": "+251912121212",
            "contact_person_email": "ermias@aquaclean.et",
            "contact_person_role": "CEO",
            "company_phone": "+251112121212",
            "company_email": "service@aquaclean.et",
            "website": "https://aquaclean.et",
            "address": "Old Airport, Near Friendship Hotel",
            "city": "Addis Ababa",
            "sub_city": "Bole",
            "latitude": 9.0156,
            "longitude": 38.7934,
            "service_radius": 35.0,
            "washing_machines_count": 0,
            "has_industrial_machines": True,
            "has_dryer": False,
            "has_iron": False,
            "has_dry_cleaning": False,
            "has_express_service": True,
            "max_daily_orders": 10,
            "employees_count": 10,
            "status": "active",
            "is_active": True,
            "is_available": True,
            "is_verified": True,
            "subscription_status": "active",
            "subscription_expiry": None,
            "monetization_type": "commission",
            "rating": 4.6,
            "total_orders_completed": 156,
            "total_revenue": 390000.0,
            "description": "Swimming pool maintenance and outdoor cleaning specialists. Serving hotels, residences, and clubs.",
            "priority_level": 2,
            "commission_rate": 0.10,
            "services": [
                ServiceOffering(
                    service_type="Pool Cleaning",
                    name="Pool Maintenance",
                    description="Weekly pool cleaning & chemical balance",
                    price=1500.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Pool Cleaning",
                    name="Pool Deep Clean",
                    description="Complete pool drain & deep clean",
                    price=5000.0,
                    currency="ETB",
                    estimated_duration_minutes=480,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Outdoor Cleaning",
                    name="Pressure Washing",
                    description="Driveway & patio pressure washing",
                    price=800.0,
                    currency="ETB",
                    estimated_duration_minutes=120,
                    is_active=True
                ),
                ServiceOffering(
                    service_type="Outdoor Cleaning",
                    name="Garden Furniture Clean",
                    description="Outdoor furniture cleaning & treatment",
                    price=400.0,
                    currency="ETB",
                    estimated_duration_minutes=90,
                    is_active=True
                ),
            ]
        },
    ]
    
    created_providers = []
    for prov_data in providers_data:
        existing = await PremiumServiceProvider.find_one({"company_name": prov_data["company_name"]})
        if existing:
            print(f"  -> Provider '{prov_data['company_name']}' already exists, skipping.")
            created_providers.append(existing)
        else:
            provider = PremiumServiceProvider(**prov_data)
            await provider.insert()
            print(f"  ✅ Created provider: {prov_data['company_name']}")
            created_providers.append(provider)
            
            # Create subscription for the provider
            if packages:
                # Assign Professional package to all demo providers
                pro_package = next((p for p in packages if p.name == "Professional"), packages[0])
                subscription = ProviderSubscription(
                    provider_id=provider.id,
                    package_id=pro_package.id,
                    status="active",
                    start_date=datetime.utcnow(),
                    end_date=datetime.utcnow() + timedelta(days=pro_package.duration_days),
                    auto_renew=True,
                    amount_paid=pro_package.price
                )
                await subscription.insert()
                print(f"     -> Subscription created for {prov_data['company_name']}")
    
    return created_providers


async def main():
    print("\n" + "="*60)
    print("🚀 WashLink Demo Data Seeder")
    print("="*60 + "\n")
    
    # Initialize database connection
    print("📦 Connecting to database...")
    await init_db()
    print("✅ Database connected!\n")
    
    # Seed subscription packages
    print("📋 Creating Subscription Packages...")
    packages = await seed_subscription_packages()
    print(f"   Total packages: {len(packages)}\n")
    
    # Seed premium providers
    print("🏢 Creating Premium Service Providers...")
    providers = await seed_premium_providers(packages)
    print(f"   Total providers: {len(providers)}\n")
    
    print("="*60)
    print("🎉 Demo data seeding completed!")
    print("="*60 + "\n")
    
    # Print summary
    print("📊 Summary:")
    print(f"   - Subscription Packages: {len(packages)}")
    for pkg in packages:
        print(f"      • {pkg.name} - {pkg.price} ETB/month")
    print(f"\n   - Premium Providers: {len(providers)}")
    for prov in providers:
        print(f"      • {prov.company_name} ({prov.contact_person_email})")
    print()


if __name__ == "__main__":
    asyncio.run(main())
