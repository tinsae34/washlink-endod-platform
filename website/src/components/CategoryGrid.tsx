// This file is kept for reference but not used in the current implementation

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

const categories: Category[] = [
  {
    id: 'laundry',
    name: 'Laundry',
    icon: <Shirt className="w-6 h-6" />,
    color: '#10B981',
    bgColor: '#ECFDF5'
  },
  {
    id: 'home_cleaning',
    name: 'Home Cleaning',
    icon: <Home className="w-6 h-6" />,
    color: '#3B82F6',
    bgColor: '#EFF6FF'
  },
  {
    id: 'car_wash',
    name: 'Car Wash',
    icon: <Car className="w-6 h-6" />,
    color: '#F59E0B',
    bgColor: '#FFFBEB'
  },
  {
    id: 'office_cleaning',
    name: 'Office Cleaning',
    icon: <Building2 className="w-6 h-6" />,
    color: '#8B5CF6',
    bgColor: '#F5F3FF'
  },
  {
    id: 'premium_care',
    name: 'Premium Care',
    icon: <Sparkles className="w-6 h-6" />,
    color: '#EC4899',
    bgColor: '#FDF2F8'
  },
  {
    id: 'eco_cleaning',
    name: 'Eco Cleaning',
    icon: <Leaf className="w-6 h-6" />,
    color: '#22C55E',
    bgColor: '#F0FDF4'
  },
  {
    id: 'dry_cleaning',
    name: 'Dry Cleaning',
    icon: <Droplets className="w-6 h-6" />,
    color: '#06B6D4',
    bgColor: '#ECFEFF'
  },
  {
    id: 'ironing',
    name: 'Ironing',
    icon: <Wind className="w-6 h-6" />,
    color: '#EF4444',
    bgColor: '#FEF2F2'
  }
];

interface CategoryGridProps {
  onCategorySelect?: (category: Category) => void;
}

export default function CategoryGrid({ onCategorySelect }: CategoryGridProps) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategorySelect?.(category)}
            className="flex flex-col items-center gap-2 group"
          >
            <div
              className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
              style={{ 
                backgroundColor: category.bgColor,
                color: category.color
              }}
            >
              {category.icon}
            </div>
            <span className="text-xs md:text-sm font-medium text-gray-700 text-center group-hover:text-gray-900">
              {category.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export type { Category };
