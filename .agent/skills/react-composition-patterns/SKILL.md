---
name: react-composition-patterns
description: React component composition patterns including compound components, render props, higher-order components, and headless components. Use when building reusable, flexible component APIs, design systems, or component libraries.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, composition, patterns, compound-components, render-props, hoc]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# React Composition Patterns

## When to use this skill

Use this skill when building reusable, flexible React component APIs.

**Primary Use Cases:**
- Building compound component APIs
- Creating headless components
- Implementing render props patterns
- Building flexible design system components
- Creating accessible component libraries

**Trigger Keywords:**
compound components, render props, higher-order components, HOC, headless components, React composition, children as function, component API, flexible components

**Applicable Situations:**
- **Design Systems**: Flexible, composable components
- **Form Libraries**: Compound form inputs
- **Dropdown/Select**: Menu with customizable items
- **Accordion/Tabs**: Collapsible content patterns
- **Modal/Dialog**: Headless overlay components

**Related Skills:**
- `react-19-hooks-patterns` - Custom hooks
- `typescript-advanced-patterns` - Type-safe APIs

**When NOT to use:**
- Simple single-purpose components
- Components without flexibility requirements
- When hooks solve the use case simpler

---

## Prerequisites

### Required Packages

```bash
npm install react@^18.0.0 react-dom@^18.0.0
npm install --save-dev @types/react
```

---

## Instructions

### Step 1: Compound Components Pattern

```tsx
// components/select.tsx
import { createContext, useContext, useState, ReactNode } from 'react';

// Context for shared state
interface SelectContextValue {
  value: string | null;
  onChange: (value: string) => void;
  isOpen: boolean;
  toggle: () => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error('Select components must be used within Select.Root');
  }
  return context;
}

// Root component
interface SelectRootProps {
  value?: string;
  onChange?: (value: string) => void;
  children: ReactNode;
}

function SelectRoot({ value: controlledValue, onChange, children }: SelectRootProps) {
  const [internalValue, setInternalValue] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  
  const value = controlledValue ?? internalValue;
  
  const handleChange = (newValue: string) => {
    setInternalValue(newValue);
    onChange?.(newValue);
    setIsOpen(false);
  };
  
  return (
    <SelectContext.Provider 
      value={{ 
        value, 
        onChange: handleChange, 
        isOpen, 
        toggle: () => setIsOpen(o => !o) 
      }}
    >
      <div className="select">{children}</div>
    </SelectContext.Provider>
  );
}

// Trigger component
function SelectTrigger({ children }: { children?: ReactNode }) {
  const { value, toggle } = useSelectContext();
  
  return (
    <button onClick={toggle} className="select-trigger">
      {children ?? value ?? 'Select...'}
    </button>
  );
}

// Content component
function SelectContent({ children }: { children: ReactNode }) {
  const { isOpen } = useSelectContext();
  
  if (!isOpen) return null;
  
  return <div className="select-content">{children}</div>;
}

// Item component
function SelectItem({ value, children }: { value: string; children: ReactNode }) {
  const { value: selected, onChange } = useSelectContext();
  
  return (
    <button
      onClick={() => onChange(value)}
      className={`select-item ${selected === value ? 'selected' : ''}`}
    >
      {children}
    </button>
  );
}

// Export compound component
export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
};

// Usage:
// <Select.Root value={value} onChange={setValue}>
//   <Select.Trigger />
//   <Select.Content>
//     <Select.Item value="a">Option A</Select.Item>
//     <Select.Item value="b">Option B</Select.Item>
//   </Select.Content>
// </Select.Root>
```

### Step 2: Render Props Pattern

```tsx
// components/toggle.tsx
import { useState, ReactNode } from 'react';

interface ToggleRenderProps {
  isOn: boolean;
  toggle: () => void;
  setOn: () => void;
  setOff: () => void;
}

interface ToggleProps {
  initialOn?: boolean;
  children: (props: ToggleRenderProps) => ReactNode;
}

export function Toggle({ initialOn = false, children }: ToggleProps) {
  const [isOn, setIsOn] = useState(initialOn);
  
  const toggle = () => setIsOn(prev => !prev);
  const setOn = () => setIsOn(true);
  const setOff = () => setIsOn(false);
  
  return <>{children({ isOn, toggle, setOn, setOff })}</>;
}

// Usage:
// <Toggle>
//   {({ isOn, toggle }) => (
//     <button onClick={toggle}>
//       {isOn ? 'ON' : 'OFF'}
//     </button>
//   )}
// </Toggle>
```

### Step 3: Headless Component Pattern

```tsx
// components/disclosure.tsx
import { useState, useCallback, useMemo, ReactNode } from 'react';

interface DisclosureState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

interface UseDisclosureOptions {
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

// Headless hook
export function useDisclosure(options: UseDisclosureOptions = {}): DisclosureState {
  const { defaultOpen = false, onOpen, onClose } = options;
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  const open = useCallback(() => {
    setIsOpen(true);
    onOpen?.();
  }, [onOpen]);
  
  const close = useCallback(() => {
    setIsOpen(false);
    onClose?.();
  }, [onClose]);
  
  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [isOpen, open, close]);
  
  return useMemo(() => ({ isOpen, open, close, toggle }), [isOpen, open, close, toggle]);
}

// Render props wrapper (optional)
interface DisclosureProps extends UseDisclosureOptions {
  children: (state: DisclosureState) => ReactNode;
}

export function Disclosure({ children, ...options }: DisclosureProps) {
  const state = useDisclosure(options);
  return <>{children(state)}</>;
}

// Usage with hook:
// const { isOpen, toggle } = useDisclosure();
// <button onClick={toggle}>{isOpen ? 'Close' : 'Open'}</button>
// {isOpen && <div>Content</div>}

// Usage with component:
// <Disclosure>
//   {({ isOpen, toggle }) => (
//     <>
//       <button onClick={toggle}>{isOpen ? 'Collapse' : 'Expand'}</button>
//       {isOpen && <div>Details here</div>}
//     </>
//   )}
// </Disclosure>
```

### Step 4: Slot Pattern for Flexible Layouts

```tsx
// components/card.tsx
import { ReactNode, Children, isValidElement, cloneElement } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

interface SlotProps {
  children: ReactNode;
  className?: string;
}

function CardHeader({ children, className = '' }: SlotProps) {
  return <div className={`card-header ${className}`}>{children}</div>;
}

function CardBody({ children, className = '' }: SlotProps) {
  return <div className={`card-body ${className}`}>{children}</div>;
}

function CardFooter({ children, className = '' }: SlotProps) {
  return <div className={`card-footer ${className}`}>{children}</div>;
}

function CardRoot({ children, className = '' }: CardProps) {
  // Find slots by type
  const header = Children.toArray(children).find(
    child => isValidElement(child) && child.type === CardHeader
  );
  const body = Children.toArray(children).find(
    child => isValidElement(child) && child.type === CardBody
  );
  const footer = Children.toArray(children).find(
    child => isValidElement(child) && child.type === CardFooter
  );
  
  return (
    <article className={`card ${className}`}>
      {header}
      {body}
      {footer}
    </article>
  );
}

export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
};

// Usage:
// <Card.Root>
//   <Card.Header>Title</Card.Header>
//   <Card.Body>Content here</Card.Body>
//   <Card.Footer>Actions</Card.Footer>
// </Card.Root>
```

### Step 5: Polymorphic Components

```tsx
// components/box.tsx
import { ElementType, ComponentPropsWithoutRef, ReactNode } from 'react';

type BoxProps<E extends ElementType> = {
  as?: E;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<E>, 'as' | 'children'>;

export function Box<E extends ElementType = 'div'>({
  as,
  children,
  ...props
}: BoxProps<E>) {
  const Component = as || 'div';
  return <Component {...props}>{children}</Component>;
}

// Usage:
// <Box as="section" className="container">Section content</Box>
// <Box as="button" onClick={handleClick}>Click me</Box>
// <Box as="a" href="/home">Go home</Box>

// Typed button example
type ButtonProps<E extends ElementType> = BoxProps<E> & {
  variant?: 'primary' | 'secondary';
};

export function Button<E extends ElementType = 'button'>({
  as,
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps<E>) {
  return (
    <Box
      as={as || 'button'}
      className={`btn btn-${variant} ${className}`}
      {...props}
    />
  );
}
```

---

## Examples

### Example 1: Accordion with Compound Components

```tsx
import { createContext, useContext, useState, ReactNode } from 'react';

interface AccordionContextValue {
  openItems: Set<string>;
  toggle: (item: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function AccordionRoot({ 
  children, 
  multiple = false 
}: { 
  children: ReactNode; 
  multiple?: boolean; 
}) {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  
  const toggle = (item: string) => {
    setOpenItems(prev => {
      const next = new Set(multiple ? prev : []);
      if (prev.has(item)) {
        next.delete(item);
      } else {
        next.add(item);
      }
      return next;
    });
  };
  
  return (
    <AccordionContext.Provider value={{ openItems, toggle }}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

function AccordionItem({ value, children }: { value: string; children: ReactNode }) {
  return <div className="accordion-item" data-value={value}>{children}</div>;
}

function AccordionTrigger({ value, children }: { value: string; children: ReactNode }) {
  const ctx = useContext(AccordionContext)!;
  const isOpen = ctx.openItems.has(value);
  
  return (
    <button 
      onClick={() => ctx.toggle(value)}
      aria-expanded={isOpen}
      className="accordion-trigger"
    >
      {children}
      <span className={`icon ${isOpen ? 'open' : ''}`}>▼</span>
    </button>
  );
}

function AccordionContent({ value, children }: { value: string; children: ReactNode }) {
  const ctx = useContext(AccordionContext)!;
  const isOpen = ctx.openItems.has(value);
  
  if (!isOpen) return null;
  
  return <div className="accordion-content">{children}</div>;
}

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
};
```

---

## Edge Cases

### Case 1: Missing Context Provider

**Handling:**
```tsx
function useSelectContext() {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error(
      'Select components must be wrapped in <Select.Root>'
    );
  }
  return context;
}
```

### Case 2: Dynamic Children Order

**Handling:** Use explicit slots instead of relying on children order.

---

## Troubleshooting

### Issue 1: Context Value Undefined

**Cause**: Component used outside provider

**Solution:** Add context check with helpful error message.

### Issue 2: Unnecessary Re-renders

**Cause**: Context value object recreated each render

**Solution:** Memoize context value:
```tsx
const value = useMemo(() => ({ state, actions }), [state]);
```

---

## Best Practices

### 1. Provide Clear Error Messages

```tsx
if (!context) {
  throw new Error(`${componentName} must be used within ${providerName}`);
}
```

### 2. Support Controlled and Uncontrolled Modes

```tsx
const value = controlledValue ?? internalValue;
```

### 3. Memoize Context Values

Prevent unnecessary re-renders with useMemo.

---

## Success Criteria

- [ ] Compound components share state via context
- [ ] Components work in both controlled/uncontrolled modes
- [ ] TypeScript types are correct
- [ ] Clear error messages for misuse
- [ ] Context values are memoized
- [ ] Accessible ARIA attributes included

---

## References

### Official Documentation
- [React Composition](https://react.dev/learn/passing-props-to-a-component)
- [Context](https://react.dev/reference/react/useContext)

### Related Skills
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md)
- [typescript-advanced-patterns](../typescript-advanced-patterns/SKILL.md)
