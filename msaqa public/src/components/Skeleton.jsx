import React from 'react';

const Skeleton = ({ className = '', variant = 'default', count = 1 }) => {
  const baseClasses = 'animate-pulse bg-gray-200 rounded';
  
  const variants = {
    default: 'h-4 w-full',
    circle: 'rounded-full',
    card: 'h-48 w-full',
    text: 'h-4',
    title: 'h-6',
    button: 'h-10 w-32',
    image: 'h-40 w-full',
    avatar: 'h-12 w-12 rounded-full',
  };

  const skeletonClass = `${baseClasses} ${variants[variant]} ${className}`;

  if (count === 1) {
    return <div className={skeletonClass} />;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={skeletonClass} />
      ))}
    </>
  );
};

// Pre-built skeleton components for common use cases
export const MenuItemSkeleton = () => (
  <div className="bg-white rounded-lg shadow-sm p-4 space-y-3">
    <Skeleton variant="image" className="rounded-lg" />
    <Skeleton variant="title" className="w-3/4" />
    <Skeleton variant="text" className="w-1/2" />
    <div className="flex justify-between items-center">
      <Skeleton variant="text" className="w-20" />
      <Skeleton variant="button" className="h-8 w-24" />
    </div>
  </div>
);

export const CategorySkeleton = () => (
  <div className="flex flex-col items-center space-y-2">
    <Skeleton variant="circle" className="h-16 w-16" />
    <Skeleton variant="text" className="w-20 h-3" />
  </div>
);

export const OrderCardSkeleton = () => (
  <div className="bg-white rounded-lg shadow-sm p-4 space-y-3">
    <div className="flex justify-between items-start">
      <div className="space-y-2 flex-1">
        <Skeleton variant="title" className="w-32" />
        <Skeleton variant="text" className="w-48" />
      </div>
      <Skeleton variant="text" className="w-20" />
    </div>
    <div className="border-t pt-3">
      <Skeleton variant="text" count={2} className="mb-2" />
    </div>
    <div className="flex justify-between items-center">
      <Skeleton variant="text" className="w-24" />
      <Skeleton variant="button" className="h-8 w-28" />
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center space-x-4">
      <Skeleton variant="avatar" className="h-20 w-20" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="title" className="w-48" />
        <Skeleton variant="text" className="w-32" />
      </div>
    </div>
    <div className="space-y-4">
      <Skeleton variant="card" className="h-24" />
      <Skeleton variant="card" className="h-24" />
      <Skeleton variant="card" className="h-24" />
    </div>
  </div>
);

export default Skeleton;
