# Admin UI Entry Points Design

## Overview

This design documents the implementation of Shopify Admin UI entry points for the Catalog Pro app, enabling merchants to access AI image generation functionality directly from their product management workflow. The entry points consist of Admin Action extensions and Admin Link navigation components that integrate seamlessly with Shopify's native admin interface.

## Technology Stack & Dependencies

- **Admin UI Extensions**: `@shopify/ui-extensions-react/admin`
- **App Bridge**: `@shopify/app-bridge-react` 
- **Polaris**: `@shopify/polaris` for consistent UI components
- **Remix Framework**: Server-side routing and actions
- **Extension API Version**: `2025-04`

## Component Architecture

### Admin Action Extension Structure

```
extensions/catalog-pro/
├── shopify.extension.toml          # Extension configuration
├── src/
│   ├── ActionExtension.tsx         # Product details action
│   └── AdminLinkExtension.tsx      # Dashboard navigation link
├── locales/
│   ├── en.default.json            # English translations
│   └── fr.json                    # French translations
└── package.json
```

### Component Hierarchy

```mermaid
graph TD
    A[Admin Product Page] --> B[Generate AI Images Action]
    B --> C[Modal Component]
    C --> D[Preset Selector]
    C --> E[Scene Upload]
    C --> F[Generation Controls]
    
    G[Admin Navigation] --> H[Catalog Pro Link]
    H --> I[App Dashboard Route]
    
    J[Remix App Routes] --> K[app.ai-generation.tsx]
    J --> L[app.dashboard.tsx]
```

### Extension Targeting Configuration

#### Product Details Action Extension

| Property | Value | Description |
|----------|-------|-------------|
| **Target** | `admin.product-details.action.render` | Renders action button on product detail pages |
| **Module** | `./src/ActionExtension.tsx` | React component handling the action |
| **Scope** | Single product context | Accesses current product data |

#### Admin Link Extension (Optional)

| Property | Value | Description |
|----------|-------|-------------|
| **Target** | `admin.navigation.link.render` | Navigation link in admin sidebar |
| **Module** | `./src/AdminLinkExtension.tsx` | Quick access to app dashboard |
| **Label** | "Catalog Pro" | Branded navigation entry |

## Data Models & API Integration

### Product Context Access

```typescript
interface ProductContext {
  selected: Array<{
    id: string;           // Product GID
    title: string;        // Product title
    handle: string;       // URL handle
    images: Array<{       // Existing product images
      id: string;
      url: string;
      alt?: string;
    }>;
  }>;
}
```

### GraphQL Queries for Extension

```graphql
query ProductImages($id: ID!) {
  product(id: $id) {
    id
    title
    handle
    images(first: 10) {
      edges {
        node {
          id
          url
          altText
          width
          height
        }
      }
    }
    variants(first: 5) {
      edges {
        node {
          id
          image {
            id
            url
          }
        }
      }
    }
  }
}
```

## Routing & Navigation

### Remix Route Integration

| Route Path | Purpose | Method | Parameters |
|------------|---------|--------|------------|
| `/app/ai-generation` | Main generation interface | GET/POST | `productId`, `preset`, `scene` |
| `/app/ai-generation/modal` | Modal-specific layout | GET | `productId` |
| `/app/dashboard` | App home dashboard | GET | - |

### Route Handler Implementation

```typescript
// app/routes/app.ai-generation.tsx
export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId");
  
  if (productId) {
    // Fetch product data for the modal
    const response = await admin.graphql(ProductImagesQuery, {
      variables: { id: productId }
    });
    return { product: response.data.product };
  }
  
  return { product: null };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  
  // Handle AI generation request
  const productId = formData.get("productId");
  const preset = formData.get("preset");
  const sceneFile = formData.get("scene");
  
  // Process AI generation (detailed in AI Integration design)
  return { success: true, generatedImages: [] };
};
```

## Business Logic Layer

### Extension Action Flow

```mermaid
sequenceDiagram
    participant M as Merchant
    participant PE as Product Extension
    participant RA as Remix App
    participant SA as Shopify Admin API
    participant AI as AI Service
    
    M->>PE: Click "Generate AI Images"
    PE->>RA: Open modal with productId
    RA->>SA: Fetch product images
    SA-->>RA: Return product data
    RA-->>PE: Render generation interface
    
    M->>PE: Select preset & upload scene
    PE->>RA: Submit generation request
    RA->>AI: Process image generation
    AI-->>RA: Return generated images
    RA->>SA: Upload via stagedUploadsCreate
    SA-->>RA: Return upload URLs
    RA-->>PE: Show preview images
    
    M->>PE: Approve & publish
    PE->>RA: Confirm publication
    RA->>SA: Call productCreateMedia
    SA-->>RA: Attach images to product
    RA-->>PE: Show success confirmation
```

### State Management Pattern

```typescript
interface GenerationState {
  step: 'preset' | 'upload' | 'generating' | 'preview' | 'publishing';
  productData: ProductContext;
  selectedPreset: string;
  sceneImage?: File;
  generatedImages: Array<{
    id: string;
    url: string;
    approved: boolean;
  }>;
  error?: string;
}
```

## UI Architecture & Modal Design

### Modal Component Structure

```mermaid
graph TD
    A[AdminAction Container] --> B[Header with Product Title]
    A --> C[Step Indicator]
    A --> D[Content Area]
    A --> E[Action Buttons]
    
    D --> F[Preset Selection Grid]
    D --> G[Scene Upload Zone]
    D --> H[Generation Progress]
    D --> I[Image Preview Grid]
    
    E --> J[Cancel Button]
    E --> K[Back Button]
    E --> L[Continue/Generate Button]
```

### Preset Selection Interface

```typescript
interface PresetOption {
  id: string;
  name: string;           // "Amazon Clean", "Etsy Cozy"
  description: string;    // Brief preset description
  thumbnail: string;      // Preview image URL
  prompt: string;         // AI generation prompt
  constraints: {
    aspectRatio?: string;
    size?: string;
    background?: string;
  };
}
```

### Image Preview Component

```mermaid
graph LR
    A[Image Grid] --> B[Original Image]
    A --> C[Generated Option 1]
    A --> D[Generated Option 2]
    A --> E[Generated Option 3]
    
    C --> F[Approve Checkbox]
    D --> G[Approve Checkbox]
    E --> H[Approve Checkbox]
    
    F --> I[Publish Options]
    G --> I
    H --> I
    
    I --> J[Replace Main]
    I --> K[Add as New]
    I --> L[Attach to Variant]
```

## Middleware & Integration

### Authentication Flow

```typescript
// Extension authentication check
const authenticateExtension = async (request: Request) => {
  try {
    const { admin, session } = await authenticate.admin(request);
    return { admin, session, authenticated: true };
  } catch (error) {
    return { authenticated: false, error };
  }
};
```

### Error Handling Strategy

| Error Type | Handler | User Experience |
|------------|---------|-----------------|
| **Authentication Failed** | Redirect to OAuth | Seamless re-authentication |
| **Product Not Found** | Show error toast | "Product not available" |
| **API Rate Limit** | Retry with backoff | "Processing, please wait" |
| **Generation Failed** | Fallback options | "Try different preset" |
| **Upload Failed** | Retry mechanism | "Upload failed, retry?" |

### Validation Rules

```typescript
interface ValidationRules {
  productId: {
    required: true;
    format: /^gid:\/\/shopify\/Product\/\d+$/;
  };
  preset: {
    required: true;
    enum: ['amazon-clean', 'etsy-cozy', 'studio-pastel', 'custom'];
  };
  sceneImage: {
    maxSize: '10MB';
    formats: ['jpg', 'jpeg', 'png', 'webp'];
    dimensions: {
      min: { width: 512, height: 512 };
      max: { width: 4096, height: 4096 };
    };
  };
}
```

## Testing Strategy

### Extension Testing Framework

```typescript
// Mock extension environment
interface MockExtensionAPI {
  data: {
    selected: Array<{
      id: string;
      title: string;
    }>;
  };
  close: jest.Mock;
  i18n: {
    translate: jest.Mock;
  };
}

describe('Product Action Extension', () => {
  test('opens modal with product context', () => {
    // Test modal opening with correct product data
  });
  
  test('handles preset selection', () => {
    // Test preset selection and validation
  });
  
  test('processes image generation request', () => {
    // Test generation flow and error handling
  });
});
```

### Integration Test Scenarios

1. **Product Page Integration**
   - Action button appears on product pages
   - Modal opens with correct product context
   - Product data loads successfully

2. **Generation Workflow**
   - Preset selection works correctly
   - Scene upload validates file types
   - Generation requests route to Remix actions

3. **Error Recovery**
   - Network failures show appropriate messages
   - Invalid products handle gracefully
   - Authentication errors redirect correctly

### Performance Testing

| Metric | Target | Test Method |
|--------|--------|-------------|
| **Modal Load Time** | < 2 seconds | Lighthouse performance audit |
| **Extension Bundle Size** | < 50KB | Bundle analyzer |
| **API Response Time** | < 5 seconds | Load testing with k6 |
| **Image Upload Speed** | < 30 seconds | File upload simulation |