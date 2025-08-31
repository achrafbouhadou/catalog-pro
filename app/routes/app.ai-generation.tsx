import { useState } from "react";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, useFetcher, useSearchParams } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Badge,
  Thumbnail,
  ProgressBar,
  Toast,
  Frame,
  Modal,
  Grid,
  Box,
  Divider,
  ButtonGroup,
  Spinner,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

// GraphQL query to fetch product details and images
const PRODUCT_IMAGES_QUERY = `#graphql
  query ProductImages($id: ID!) {
    product(id: $id) {
      id
      title
      handle
      description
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
            title
            image {
              id
              url
            }
          }
        }
      }
    }
  }
`;

// Predefined AI generation presets
const AI_PRESETS = [
  {
    id: 'amazon-clean',
    name: 'Amazon Clean',
    description: 'Clean white background with professional lighting',
    thumbnail: '/images/presets/amazon-clean.jpg',
    prompt: 'Clean white background, professional product photography, studio lighting, high contrast',
    constraints: {
      aspectRatio: '1:1',
      background: 'white',
      style: 'clean'
    }
  },
  {
    id: 'etsy-cozy',
    name: 'Etsy Cozy',
    description: 'Warm, cozy lifestyle setting with natural elements',
    thumbnail: '/images/presets/etsy-cozy.jpg',
    prompt: 'Cozy lifestyle setting, natural lighting, warm tones, rustic elements',
    constraints: {
      aspectRatio: '4:3',
      background: 'lifestyle',
      style: 'cozy'
    }
  },
  {
    id: 'studio-pastel',
    name: 'Studio Pastel',
    description: 'Soft pastel colors with minimalist studio aesthetic',
    thumbnail: '/images/presets/studio-pastel.jpg',
    prompt: 'Soft pastel background, minimalist studio setup, gentle lighting',
    constraints: {
      aspectRatio: '3:4',
      background: 'pastel',
      style: 'minimalist'
    }
  },
  {
    id: 'custom',
    name: 'Custom Scene',
    description: 'Upload your own background scene',
    thumbnail: '/images/presets/custom.jpg',
    prompt: 'Custom background scene with product integration',
    constraints: {
      aspectRatio: 'flexible',
      background: 'custom',
      style: 'custom'
    }
  }
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId");
  
  if (!productId) {
    return json({ product: null, presets: AI_PRESETS });
  }

  try {
    const { admin } = await authenticate.admin(request);
    
    const response = await admin.graphql(PRODUCT_IMAGES_QUERY, {
      variables: { id: productId }
    });
    
    const result = await response.json();
    
    if (result.errors) {
      console.error('GraphQL errors:', result.errors);
      return json({ 
        product: null, 
        presets: AI_PRESETS,
        error: 'Failed to fetch product data'
      });
    }

    return json({ 
      product: result.data.product, 
      presets: AI_PRESETS 
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return json({ 
      product: null, 
      presets: AI_PRESETS,
      error: 'Failed to fetch product data'
    });
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  
  const formData = await request.formData();
  const intent = formData.get("intent");
  
  switch (intent) {
    case "generate-images": {
      const productId = formData.get("productId") as string;
      const preset = formData.get("preset") as string;
      const sceneFile = formData.get("scene") as File;
      
      // Simulate AI image generation process
      // In a real implementation, this would call an AI service
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const generatedImages = [
        {
          id: 'gen-1',
          url: 'https://via.placeholder.com/500x500/f0f0f0/333?text=Generated+1',
          approved: false,
          prompt: AI_PRESETS.find(p => p.id === preset)?.prompt || 'Custom prompt'
        },
        {
          id: 'gen-2',
          url: 'https://via.placeholder.com/500x500/f8f8f8/333?text=Generated+2',
          approved: false,
          prompt: AI_PRESETS.find(p => p.id === preset)?.prompt || 'Custom prompt'
        },
        {
          id: 'gen-3',
          url: 'https://via.placeholder.com/500x500/e8e8e8/333?text=Generated+3',
          approved: false,
          prompt: AI_PRESETS.find(p => p.id === preset)?.prompt || 'Custom prompt'
        }
      ];
      
      return json({ 
        success: true, 
        generatedImages,
        message: 'Images generated successfully!'
      });
    }
    
    case "publish-images": {
      const productId = formData.get("productId") as string;
      const approvedImages = JSON.parse(formData.get("approvedImages") as string);
      
      // Simulate publishing process
      // In a real implementation, this would:
      // 1. Upload images via stagedUploadsCreate
      // 2. Attach to product via productCreateMedia
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return json({ 
        success: true, 
        publishedCount: approvedImages.length,
        message: `${approvedImages.length} images published to product!`
      });
    }
    
    default:
      return json({ error: 'Invalid action' }, { status: 400 });
  }
};

export default function AIGeneration() {
  const { product, presets, error } = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const fetcher = useFetcher<typeof action>();
  
  const [currentStep, setCurrentStep] = useState<'preset' | 'upload' | 'generating' | 'preview' | 'publishing'>('preset');
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [sceneFile, setSceneFile] = useState<File | null>(null);
  const [generatedImages, setGeneratedImages] = useState<any[]>([]);
  const [approvedImages, setApprovedImages] = useState<string[]>([]);
  
  // Check if this is being loaded in modal mode (from extension)
  const isModal = searchParams.get('modal') === 'true';
  const productId = searchParams.get('productId');
  
  const isGenerating = fetcher.state === 'submitting' && fetcher.formData?.get('intent') === 'generate-images';
  const isPublishing = fetcher.state === 'submitting' && fetcher.formData?.get('intent') === 'publish-images';

  // Handle generation result
  if (fetcher.data?.generatedImages && currentStep !== 'preview') {
    setGeneratedImages(fetcher.data.generatedImages);
    setCurrentStep('preview');
  }

  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId);
    if (presetId === 'custom') {
      setCurrentStep('upload');
    } else {
      // For predefined presets, we can go directly to generation
      setCurrentStep('generating');
      generateImages(presetId);
    }
  };

  const generateImages = (preset: string, file?: File) => {
    const formData = new FormData();
    formData.append('intent', 'generate-images');
    formData.append('productId', productId || '');
    formData.append('preset', preset);
    if (file) {
      formData.append('scene', file);
    }
    
    fetcher.submit(formData, { method: 'post' });
  };

  const handleFileUpload = (file: File) => {
    setSceneFile(file);
    setCurrentStep('generating');
    generateImages('custom', file);
  };

  const toggleImageApproval = (imageId: string) => {
    setApprovedImages(prev => 
      prev.includes(imageId) 
        ? prev.filter(id => id !== imageId)
        : [...prev, imageId]
    );
  };

  const publishApprovedImages = () => {
    if (approvedImages.length === 0) return;
    
    const formData = new FormData();
    formData.append('intent', 'publish-images');
    formData.append('productId', productId || '');
    formData.append('approvedImages', JSON.stringify(approvedImages));
    
    setCurrentStep('publishing');
    fetcher.submit(formData, { method: 'post' });
  };

  const renderPresetSelection = () => (
    <Grid>
      {presets.map((preset) => (
        <Grid.Cell key={preset.id} columnSpan={{ xs: 6, sm: 3, md: 3, lg: 3, xl: 3 }}>
          <Card>
            <div style={{ cursor: 'pointer' }} onClick={() => handlePresetSelect(preset.id)}>
              <BlockStack gap="300">
                <Box 
                  background="bg-surface-secondary" 
                  padding="400"
                  borderRadius="200"
                  minHeight="120px"
                >
                  <Text variant="bodyMd" alignment="center" tone="subdued">
                    {preset.name}
                  </Text>
                </Box>
                <BlockStack gap="100">
                  <Text variant="headingMd" as="h3">{preset.name}</Text>
                  <Text variant="bodyMd" tone="subdued">{preset.description}</Text>
                </BlockStack>
              </BlockStack>
            </div>
          </Card>
        </Grid.Cell>
      ))}
    </Grid>
  );

  const renderSceneUpload = () => (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">Upload Custom Scene</Text>
        <Text variant="bodyMd" tone="subdued">
          Upload an image that will serve as the background scene for your product images.
        </Text>
        
        <Box 
          background="bg-surface-secondary" 
          padding="600"
          borderRadius="200"
          borderStyle="dashed"
          borderWidth="025"
          borderColor="border"
        >
          <BlockStack gap="200" align="center">
            <Text variant="bodyMd" alignment="center">
              Drag and drop an image, or click to browse
            </Text>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
              style={{ display: 'none' }}
              id="scene-upload"
            />
            <Button onClick={() => document.getElementById('scene-upload')?.click()}>
              Choose File
            </Button>
          </BlockStack>
        </Box>
        
        <ButtonGroup>
          <Button onClick={() => setCurrentStep('preset')}>Back</Button>
        </ButtonGroup>
      </BlockStack>
    </Card>
  );

  const renderGenerating = () => (
    <Card>
      <BlockStack gap="400" align="center">
        <Spinner size="large" />
        <Text variant="headingMd" as="h2" alignment="center">
          Generating AI Images...
        </Text>
        <Text variant="bodyMd" alignment="center" tone="subdued">
          This may take a few moments. Please wait while we create your product images.
        </Text>
        <ProgressBar progress={60} />
      </BlockStack>
    </Card>
  );

  const renderPreview = () => (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">Generated Images</Text>
          <Text variant="bodyMd" tone="subdued">
            Select the images you'd like to add to your product. You can approve multiple images.
          </Text>
        </BlockStack>
      </Card>
      
      <Grid>
        {generatedImages.map((image) => (
          <Grid.Cell key={image.id} columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
            <Card>
              <BlockStack gap="300">
                <Box position="relative">
                  <img 
                    src={image.url} 
                    alt="Generated product image"
                    style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                  />
                  {approvedImages.includes(image.id) && (
                    <div style={{ 
                      position: 'absolute', 
                      top: '8px', 
                      right: '8px',
                      background: 'green',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      ✓ Approved
                    </div>
                  )}
                </Box>
                <Button 
                  onClick={() => toggleImageApproval(image.id)}
                  variant={approvedImages.includes(image.id) ? "primary" : "secondary"}
                  fullWidth
                >
                  {approvedImages.includes(image.id) ? 'Approved' : 'Approve'}
                </Button>
              </BlockStack>
            </Card>
          </Grid.Cell>
        ))}
      </Grid>
      
      <Card>
        <InlineStack align="space-between">
          <Button onClick={() => {
            setCurrentStep('preset');
            setGeneratedImages([]);
            setApprovedImages([]);
          }}>
            Generate New Images
          </Button>
          <ButtonGroup>
            <Badge tone="info">{approvedImages.length} selected</Badge>
            <Button 
              variant="primary" 
              onClick={publishApprovedImages}
              disabled={approvedImages.length === 0 || isPublishing}
              loading={isPublishing}
            >
              Publish to Product
            </Button>
          </ButtonGroup>
        </InlineStack>
      </Card>
    </BlockStack>
  );

  const renderPublishing = () => (
    <Card>
      <BlockStack gap="400" align="center">
        <Spinner size="large" />
        <Text variant="headingMd" as="h2" alignment="center">
          Publishing Images...
        </Text>
        <Text variant="bodyMd" alignment="center" tone="subdued">
          Adding approved images to your product. This will only take a moment.
        </Text>
      </BlockStack>
    </Card>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'preset':
        return renderPresetSelection();
      case 'upload':
        return renderSceneUpload();
      case 'generating':
        return renderGenerating();
      case 'preview':
        return renderPreview();
      case 'publishing':
        return renderPublishing();
      default:
        return renderPresetSelection();
    }
  };

  // If there's an error, show it
  if (error) {
    return (
      <Page>
        <TitleBar title="AI Image Generation - Error" />
        <Card>
          <Text variant="bodyMd" tone="critical">{error}</Text>
        </Card>
      </Page>
    );
  }

  const pageTitle = product ? `AI Images for ${product.title}` : 'AI Image Generation';

  return (
    <Frame>
      <Page>
        <TitleBar title={pageTitle} />
        
        <Layout>
          <Layout.Section>
            {product && (
              <Card>
                <InlineStack gap="400" align="space-between">
                  <InlineStack gap="400">
                    {product.images.edges[0] && (
                      <Thumbnail
                        source={product.images.edges[0].node.url}
                        alt={product.title}
                        size="medium"
                      />
                    )}
                    <BlockStack gap="100">
                      <Text variant="headingMd" as="h2">{product.title}</Text>
                      <Text variant="bodyMd" tone="subdued">
                        {product.images.edges.length} existing images
                      </Text>
                    </BlockStack>
                  </InlineStack>
                  <Badge tone="info">Step {currentStep === 'preset' ? '1' : currentStep === 'upload' || currentStep === 'generating' ? '2' : '3'} of 3</Badge>
                </InlineStack>
              </Card>
            )}
            
            <div style={{ marginTop: '20px' }}>
              {renderCurrentStep()}
            </div>
          </Layout.Section>
        </Layout>
        
        {fetcher.data?.message && (
          <Toast content={fetcher.data.message} onDismiss={() => {}} />
        )}
      </Page>
    </Frame>
  );
}