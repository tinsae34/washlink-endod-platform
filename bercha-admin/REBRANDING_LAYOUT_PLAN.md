# Bercha Admin - Rebranding & Advanced Layout Implementation Plan

## 📋 Overview

**Project**: Bercha Admin Panel Modernization  
**Objective**: Rebrand from "msaqa" to "Bercha", update color scheme from orange to green, and implement a modern advanced layout system  
**Target**: React Native Expo Admin Application  
**Timeline**: Phased implementation

---

## 🎯 Phase 1: Branding Audit & Update

### 1.1 Text Rebranding (msaqa → Bercha)

#### Files to Update:

**Configuration Files:**
```
✓ package.json
  - name: "msaqa-admin" → "bercha-admin"
  - description: Update references

✓ app.json
  - name: "msaqa-admin" → "bercha-admin"
  - slug: Update if needed
```

**API Configuration:**
```
✓ lib/api.ts
  - BASE_URL: Check domain references
  - Comments and documentation
```

**Context Files:**
```
✓ contexts/AdminContext.tsx
  - AsyncStorage keys: 'msaqa_admin_token' → 'bercha_admin_token'
  - Any hardcoded text references
```

**Screen Components:**
```
✓ app/login.tsx
  - Title: "msaqa Admin" → "Bercha Admin"
  - Welcome messages
  - Branding text

✓ app/(tabs)/index.tsx (Dashboard)
  - Header titles
  - Statistics labels
  - Any branding references

✓ app/(tabs)/orders.tsx
  - Tab titles
  - Status messages

✓ app/(tabs)/menu.tsx
  - Section headers
  - Form labels

✓ app/(tabs)/sellers.tsx
  - Page titles
  - Action labels

✓ app/(tabs)/ads.tsx
  - Campaign references
  - Form labels

✓ app/(tabs)/users.tsx
  - User management labels

✓ app/(tabs)/delivery.tsx
  - Delivery driver labels
```

**Search Strategy:**
```bash
# Find all "msaqa" references
grep -r "msaqa" --include="*.tsx" --include="*.ts" --include="*.json"

# Find all "Msaqa" references (capitalized)
grep -r "Msaqa" --include="*.tsx" --include="*.ts"

# Find all "MSAQA" references (uppercase)
grep -r "MSAQA" --include="*.tsx" --include="*.ts"
```

---

## 🎨 Phase 2: Color Scheme Update (Orange → Green)

### 2.1 Color Mapping

**Old Orange Palette:**
```typescript
orange: {
  50: '#fff7ed',
  100: '#ffedd5',
  200: '#fed7aa',
  300: '#fdba74',
  400: '#fb923c',
  500: '#f97316',  // Primary
  600: '#ea580c',
  700: '#c2410c',
  800: '#9a3412',
  900: '#7c2d12',
}
```

**New Green Palette:**
```typescript
green: {
  50: '#f0fdf4',
  100: '#dcfce7',
  200: '#bbf7d0',
  300: '#86efac',
  400: '#4ade80',
  500: '#10b981',  // Primary (Bercha brand)
  600: '#059669',
  700: '#047857',
  800: '#065f46',
  900: '#064e3b',
}
```

### 2.2 Files to Update

**Inline Styles:**
```typescript
// Find and replace patterns:
backgroundColor: '#f97316' → backgroundColor: '#10b981'
backgroundColor: '#ea580c' → backgroundColor: '#059669'
color: '#f97316' → color: '#10b981'
borderColor: '#f97316' → borderColor: '#10b981'

// React Native color names (if used):
'orange' → '#10b981'
```

**Component-Specific Updates:**

**Login Screen (`app/login.tsx`):**
```typescript
Lines to update:
- Button backgrounds
- Input focus colors
- Brand accent colors
- Loading indicators
```

**Dashboard (`app/(tabs)/index.tsx`):**
```typescript
Lines to update:
- Stat card accents
- Chart colors (if any)
- Badge colors
- Active state indicators
```

**Orders Screen (`app/(tabs)/orders.tsx`):**
```typescript
Lines to update:
- Status badges (pending, confirmed, etc.)
- Action button colors
- Tab indicators
- Verification status colors
```

**Menu Screen (`app/(tabs)/menu.tsx`):**
```typescript
Lines to update:
- Add/Edit button colors
- Category badges
- Active state indicators
- Form input focus colors
```

**Sellers Screen (`app/(tabs)/sellers.tsx`):**
```typescript
Lines to update:
- Payout status colors
- Action button colors
- Earnings indicators
- Tab active states
```

**Ads Screen (`app/(tabs)/ads.tsx`):**
```typescript
Lines to update:
- Active/Inactive toggles
- Add campaign buttons
- Status indicators
```

**Tab Bar (`app/(tabs)/_layout.tsx`):**
```typescript
Lines to update:
- Active tab color
- Tab bar tint color
- Icon colors
```

### 2.3 Search & Replace Strategy

```bash
# Find all orange color references
grep -r "#f97316\|#ea580c\|#fb923c\|#fdba74" --include="*.tsx" --include="*.ts"

# Find text-based color references
grep -r "orange-500\|orange-600\|orange-400" --include="*.tsx"

# Find backgroundColor/color style props
grep -r "backgroundColor.*orange\|color.*orange" --include="*.tsx"
```

---

## 🏗️ Phase 3: Advanced Layout System

### 3.1 Current Layout Analysis

**Current Structure:**
- Basic tab navigation
- Simple card-based layouts
- Minimal animations
- Standard React Native components

**Limitations:**
- No consistent spacing system
- Limited visual hierarchy
- Basic component styling
- No advanced interactions

### 3.2 New Advanced Layout Features

#### A. Design System Foundation

**1. Spacing System:**
```typescript
// lib/theme.ts (NEW FILE)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};
```

**2. Color System:**
```typescript
// lib/colors.ts (NEW FILE)
export const colors = {
  primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
    900: '#064e3b',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
};
```

**3. Typography System:**
```typescript
// lib/typography.ts (NEW FILE)
export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
};
```

#### B. Advanced Component Library

**1. Enhanced Card Component:**
```typescript
// components/Card.tsx (NEW FILE)
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, shadows, borderRadius, spacing } from '../lib/theme';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof spacing;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  style,
}) => {
  return (
    <View style={[
      styles.base,
      variant === 'elevated' && [styles.elevated, shadows.md],
      variant === 'outlined' && styles.outlined,
      variant === 'filled' && styles.filled,
      { padding: spacing[padding] },
      style,
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.lg,
    backgroundColor: '#fff',
  },
  elevated: {
    backgroundColor: '#fff',
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  filled: {
    backgroundColor: colors.primary[50],
  },
});
```

**2. Modern Button Component:**
```typescript
// components/Button.tsx (NEW FILE)
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, borderRadius, spacing } from '../lib/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
}) => {
  const buttonStyle = [
    styles.base,
    styles[variant],
    styles[`size_${size}`],
    (disabled || loading) && styles.disabled,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.primary[500]} />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, styles[`text_${variant}`]]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
  },
  primary: {
    backgroundColor: colors.primary[500],
  },
  secondary: {
    backgroundColor: colors.neutral[100],
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary[500],
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  size_sm: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  size_md: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  size_lg: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '600',
  },
  text_primary: {
    color: '#fff',
  },
  text_secondary: {
    color: colors.neutral[700],
  },
  text_outline: {
    color: colors.primary[500],
  },
  text_ghost: {
    color: colors.primary[500],
  },
});
```

**3. Badge Component:**
```typescript
// components/Badge.tsx (NEW FILE)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius, spacing } from '../lib/theme';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  size = 'md',
}) => {
  return (
    <View style={[styles.base, styles[variant], styles[`size_${size}`]]}>
      <Text style={[styles.text, styles[`text_${size}`]]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  success: {
    backgroundColor: colors.primary[100],
  },
  warning: {
    backgroundColor: '#fef3c7',
  },
  error: {
    backgroundColor: '#fee2e2',
  },
  info: {
    backgroundColor: '#dbeafe',
  },
  neutral: {
    backgroundColor: colors.neutral[100],
  },
  size_sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  size_md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    fontWeight: '600',
  },
  text_sm: {
    fontSize: 10,
  },
  text_md: {
    fontSize: 12,
  },
});
```

**4. Stats Card Component:**
```typescript
// components/StatsCard.tsx (NEW FILE)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './Card';
import { colors, spacing, typography } from '../lib/theme';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  trend,
  color = colors.primary[500],
}) => {
  return (
    <Card variant="elevated" padding="lg">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {icon && <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>{icon}</View>}
        </View>
        <Text style={[styles.value, { color }]}>{value}</Text>
        {trend && (
          <Text style={[styles.trend, trend.isPositive ? styles.trendPositive : styles.trendNegative]}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </Text>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.bodySmall,
    color: colors.neutral[600],
  },
  iconContainer: {
    padding: spacing.sm,
    borderRadius: 8,
  },
  value: {
    ...typography.h2,
    fontWeight: '700',
  },
  trend: {
    ...typography.caption,
    fontWeight: '600',
  },
  trendPositive: {
    color: colors.success,
  },
  trendNegative: {
    color: colors.error,
  },
});
```

#### C. Layout Enhancements

**1. Dashboard Grid Layout:**
```typescript
// app/(tabs)/index.tsx - Enhanced Dashboard
import { StatsCard } from '../../components/StatsCard';
import { Card } from '../../components/Card';

// Replace current stats display with:
<View style={styles.statsGrid}>
  <View style={styles.statsRow}>
    <View style={styles.statItem}>
      <StatsCard
        title="Total Users"
        value={stats.users}
        icon={<Users size={20} color={colors.primary[500]} />}
        trend={{ value: '+12%', isPositive: true }}
        color={colors.primary[500]}
      />
    </View>
    <View style={styles.statItem}>
      <StatsCard
        title="Menu Items"
        value={stats.menuItems}
        icon={<Package size={20} color={colors.info} />}
        color={colors.info}
      />
    </View>
  </View>
  <View style={styles.statsRow}>
    <View style={styles.statItem}>
      <StatsCard
        title="Total Orders"
        value={stats.orders}
        icon={<ShoppingBag size={20} color={colors.success} />}
        trend={{ value: '+8%', isPositive: true }}
        color={colors.success}
      />
    </View>
    <View style={styles.statItem}>
      <StatsCard
        title="Categories"
        value={stats.categories}
        icon={<Grid size={20} color={colors.warning} />}
        color={colors.warning}
      />
    </View>
  </View>
</View>

const styles = StyleSheet.create({
  statsGrid: {
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statItem: {
    flex: 1,
  },
});
```

**2. Enhanced Tab Bar:**
```typescript
// app/(tabs)/_layout.tsx
<Tabs
  screenOptions={{
    tabBarActiveTintColor: colors.primary[500],
    tabBarInactiveTintColor: colors.neutral[400],
    tabBarStyle: {
      backgroundColor: '#fff',
      borderTopWidth: 1,
      borderTopColor: colors.neutral[200],
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
      height: 60,
    },
    tabBarLabelStyle: {
      fontSize: 11,
      fontWeight: '600',
    },
    headerStyle: {
      backgroundColor: colors.primary[500],
    },
    headerTintColor: '#fff',
    headerTitleStyle: {
      fontWeight: '700',
      fontSize: 18,
    },
  }}
>
```

**3. Modern List Items:**
```typescript
// components/ListItem.tsx (NEW FILE)
import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../lib/theme';

interface ListItemProps {
  title: string;
  subtitle?: string;
  leftIcon?: React.ReactNode;
  rightContent?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({
  title,
  subtitle,
  leftIcon,
  rightContent,
  onPress,
  showChevron = true,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {rightContent && <View style={styles.rightContent}>{rightContent}</View>}
      {showChevron && onPress && (
        <ChevronRight size={20} color={colors.neutral[400]} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: '#fff',
    borderRadius: borderRadius.md,
    gap: spacing.md,
  },
  leftIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  subtitle: {
    fontSize: 14,
    color: colors.neutral[600],
    marginTop: 2,
  },
  rightContent: {
    marginLeft: 'auto',
  },
});
```

**4. Pull-to-Refresh Enhancement:**
```typescript
// Add to all list screens
import { RefreshControl } from 'react-native';

<ScrollView
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={colors.primary[500]}
      colors={[colors.primary[500]]}
    />
  }
>
```

**5. Loading States:**
```typescript
// components/LoadingState.tsx (NEW FILE)
import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../lib/theme';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading...' }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary[500]} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  message: {
    ...typography.body,
    color: colors.neutral[600],
  },
});
```

**6. Empty States:**
```typescript
// components/EmptyState.tsx (NEW FILE)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { colors, spacing, typography } from '../lib/theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} variant="primary" />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  icon: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.neutral[900],
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.neutral[600],
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
```

---

## 📝 Phase 4: Implementation Checklist

### Step 1: Preparation
- [ ] Backup current codebase
- [ ] Create feature branch: `feature/rebranding-layout`
- [ ] Document current state

### Step 2: Branding Updates
- [ ] Update package.json and app.json
- [ ] Update API configuration
- [ ] Update AsyncStorage keys
- [ ] Search and replace all "msaqa" text
- [ ] Update login screen branding
- [ ] Update all screen titles
- [ ] Test authentication flow

### Step 3: Color Scheme
- [ ] Create theme configuration files
- [ ] Update login screen colors
- [ ] Update dashboard colors
- [ ] Update orders screen colors
- [ ] Update menu screen colors
- [ ] Update sellers screen colors
- [ ] Update ads screen colors
- [ ] Update tab bar colors
- [ ] Test all screens visually

### Step 4: Layout System
- [ ] Create lib/theme.ts
- [ ] Create lib/colors.ts
- [ ] Create lib/typography.ts
- [ ] Create components/Card.tsx
- [ ] Create components/Button.tsx
- [ ] Create components/Badge.tsx
- [ ] Create components/StatsCard.tsx
- [ ] Create components/ListItem.tsx
- [ ] Create components/LoadingState.tsx
- [ ] Create components/EmptyState.tsx

### Step 5: Screen Refactoring
- [ ] Refactor Dashboard with new components
- [ ] Refactor Orders screen
- [ ] Refactor Menu screen
- [ ] Refactor Sellers screen
- [ ] Refactor Ads screen
- [ ] Update tab bar styling
- [ ] Add loading states
- [ ] Add empty states

### Step 6: Testing
- [ ] Test on iOS simulator
- [ ] Test on Android emulator
- [ ] Test all navigation flows
- [ ] Test all CRUD operations
- [ ] Test authentication
- [ ] Test image uploads
- [ ] Performance testing

### Step 7: Documentation
- [ ] Update README.md
- [ ] Document new components
- [ ] Create style guide
- [ ] Update screenshots

---

## 🎨 Design Specifications

### Color Usage Guidelines

**Primary Green (#10b981):**
- Primary buttons
- Active states
- Links
- Success indicators
- Brand elements

**Neutral Grays:**
- Text (900, 800, 700)
- Backgrounds (50, 100)
- Borders (200, 300)
- Disabled states (400)

**Semantic Colors:**
- Success: Green (#10b981)
- Warning: Amber (#f59e0b)
- Error: Red (#ef4444)
- Info: Blue (#3b82f6)

### Typography Scale

**Headings:**
- H1: 32px, Bold (Page titles)
- H2: 24px, Semibold (Section headers)
- H3: 20px, Semibold (Card titles)

**Body:**
- Body: 16px, Regular (Main content)
- Body Small: 14px, Regular (Secondary content)
- Caption: 12px, Regular (Labels, hints)

### Spacing Scale

- XS: 4px (Tight spacing)
- SM: 8px (Compact spacing)
- MD: 16px (Default spacing)
- LG: 24px (Comfortable spacing)
- XL: 32px (Spacious layout)
- XXL: 48px (Section separation)

---

## 🚀 Migration Strategy

### Phase A: Non-Breaking Changes (Week 1)
1. Create new theme files
2. Create new components (don't use yet)
3. Update branding text
4. Update colors in existing components

### Phase B: Component Migration (Week 2)
1. Migrate Dashboard screen
2. Migrate Orders screen
3. Test thoroughly

### Phase C: Complete Migration (Week 3)
1. Migrate remaining screens
2. Remove old code
3. Final testing
4. Documentation

---

## 📊 Success Metrics

- [ ] Zero "msaqa" references remain
- [ ] All orange colors replaced with green
- [ ] Consistent spacing across all screens
- [ ] Improved visual hierarchy
- [ ] Better user experience
- [ ] Faster development with reusable components
- [ ] Positive user feedback

---

## 🔧 Tools & Resources

**Development:**
- React Native Expo
- TypeScript
- Lucide React Native (icons)
- AsyncStorage

**Design:**
- Figma (optional mockups)
- Color contrast checker
- Typography scale calculator

**Testing:**
- iOS Simulator
- Android Emulator
- Real devices

---

## 📞 Support & Questions

For implementation questions or issues:
1. Review this documentation
2. Check component examples
3. Test incrementally
4. Document any deviations

---

**Last Updated**: January 15, 2026  
**Version**: 1.0  
**Status**: Ready for Implementation
