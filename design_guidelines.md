# Design Guidelines: Mongolian Inventory Management System

## Design Approach
**Selected Approach:** Design System-Based (Material Design principles)
**Rationale:** Utility-focused inventory management application requiring clarity, efficiency, and data-dense displays. Material Design provides excellent form controls, table layouts, and responsive patterns for business applications.

## Core Design Principles
1. **Information Clarity:** Prioritize readability and scannable data displays
2. **Functional Efficiency:** Minimize clicks, enable inline editing, clear visual hierarchy
3. **Mongolian-First:** Full Cyrillic support with appropriate typography

---

## Typography

**Font Family:**
- Primary: 'Noto Sans Mongolian', 'Roboto', sans-serif (via Google Fonts CDN)
- Ensures excellent Cyrillic character support

**Type Scale:**
- Page Headers: text-3xl font-bold (Агуулах, main page title)
- Section Headers: text-xl font-semibold (form sections)
- Product Names: text-base font-medium
- Labels/Body: text-sm
- Captions/Helper Text: text-xs text-gray-600

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16**
- Component padding: p-4 to p-6
- Section spacing: mb-8, mt-12
- Card/Container padding: p-6
- Form field gaps: gap-4
- Button padding: px-6 py-2

**Container Strategy:**
- Max-width: max-w-6xl mx-auto (main content)
- Login form: max-w-md mx-auto
- Full-width tables with horizontal scroll on mobile

**Grid Layouts:**
- Product list: Single column with full-width rows
- Warehouse view: Similar list layout with edit controls
- Form layouts: Single column, labels above inputs

---

## Component Library

### Navigation & Header
- Top navbar with app title "Агуулах Систем" (left)
- Search bar (center, 40% width on desktop)
- User indicator and logout button (right)
- Sticky positioning: sticky top-0 z-10
- Height: h-16, shadow-md

### Authentication
- Centered login card: max-w-md with shadow-lg rounded-lg
- Card padding: p-8
- Form spacing: space-y-6
- Input fields with visible borders and focus states
- Primary action button: full width

### Forms (Add Product)
- Card-based container: bg-white rounded-lg shadow-md p-6
- Label positioning: Above inputs, text-sm font-medium mb-2
- Input fields: Full width, border-2, rounded-md, p-3
- Submit button: Right-aligned or full-width on mobile
- Use Material Design-style floating labels or clear top labels

### Product List (Main Page)
**List Item Structure:**
```
[Index] [Product Name] | [Price Input] [Quantity Input] [Total: ₮XXX] [Дуусгах Button]
```
- Alternating row backgrounds: odd:bg-gray-50
- Row padding: p-4
- Border between rows: border-b
- Index: Fixed width (w-12), text-gray-600
- Product name: Flex-1, font-medium
- Input fields: Inline, w-24 for price, w-20 for quantity
- Total display: Font-semibold, text-lg
- Дуусгах button: ml-4, compact size

### Warehouse Section
- Table layout with columns: Index, Нэр (Name), Анхны тоо (Initial Qty), Одоогийн тоо (Current Qty), Засах (Edit)
- Edit icons: Font Awesome or Heroicons
- Inline edit mode: Input fields replace text on click
- Update confirmation: Small success message

### Search Bar
- Full-width input on mobile, 400px on desktop
- Left icon: Search icon (Heroicons)
- Placeholder: "Бараа хайх..." (Search products)
- Border: border-2 with focus ring
- Rounded: rounded-full for modern feel

### Buttons
**Primary (Дуусгах, Нэмэх, etc.):**
- Solid background, white text
- px-6 py-2, rounded-md
- Font: font-medium text-sm
- Hover: Slight brightness increase
- Focus: Ring offset

**Secondary (Болих, Edit):**
- Border-2, transparent background
- Same padding and font as primary

**Icon Buttons (Edit, Delete):**
- p-2, rounded-md
- Icon size: w-5 h-5

### Data Display
- Product totals: Bold, larger text
- Inventory counts: Tabular nums font-variant-numeric
- Empty states: Centered message with icon

### Cards
- All major sections in cards: bg-white rounded-lg shadow-md
- Consistent padding: p-6
- Margin between cards: mb-6

---

## Responsive Behavior

**Desktop (lg:):**
- Horizontal product list layout
- Multi-column warehouse table
- Search bar in header

**Tablet (md:):**
- Maintain horizontal layouts
- Reduce spacing slightly

**Mobile (base):**
- Stack product info vertically
- Search bar full width below header
- Warehouse table horizontal scroll
- Buttons full width

---

## Accessibility
- All inputs have visible labels
- Focus states clearly visible (ring-2)
- Sufficient contrast ratios (WCAG AA)
- Logical tab order
- Error states in red with descriptive text

---

## Icons
**Library:** Heroicons (via CDN)
- Search: MagnifyingGlassIcon
- Edit: PencilIcon
- Delete: TrashIcon
- Logout: ArrowRightOnRectangleIcon
- Add: PlusIcon

---

## Key UX Patterns
1. **Inline Editing:** Click product name/quantity in warehouse to edit
2. **Real-time Calculation:** Total updates immediately as price/quantity change
3. **Confirmation Feedback:** Brief success message after Дуусгах action
4. **Search Filtering:** Live filter as user types
5. **Auto-index:** Sequential numbering maintains order

---

## No Images Needed
This is a data-focused business application. No hero images or decorative photography required. Visual interest comes from clean layout, clear typography hierarchy, and functional design.