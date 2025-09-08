import {useEffect, useMemo, useState} from 'react';
import {
  reactExtension,
  useApi,
  AdminAction,
  BlockStack,
  Button,
  Text,
  Select,
} from '@shopify/ui-extensions-react/admin';

// The target used here must match the target used in the extension's toml file (./shopify.extension.toml)
const TARGET = 'admin.product-details.action.render';

export default reactExtension(TARGET, () => <App />);

function App() {
  // The useApi hook provides access to several useful APIs like i18n, close, and data.
  const {i18n, close, data} = useApi(TARGET);
  const [productTitle, setProductTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPreset] = useState<'amazon-clean' | 'etsy-cozy' | 'studio-pastel'>('amazon-clean');

  const productId = useMemo(() => data?.selected?.[0]?.id as string | undefined, [data]);
  // Use direct API calls to fetch data from Shopify.
  // See https://shopify.dev/docs/api/admin-graphql for more information about Shopify's GraphQL API
  useEffect(() => {
    (async function getProductInfo() {
      const getProductQuery = {
        query: `query Product($id: ID!) {
          product(id: $id) {
            title
          }
        }`,
        variables: {id: data.selected[0].id},
      };

      const res = await fetch("shopify:admin/api/graphql.json", {
        method: "POST",
        body: JSON.stringify(getProductQuery),
      });

      if (!res.ok) {
        console.error('Network error');
      }

      const productData = await res.json();
      setProductTitle(productData.data.product.title);
    })();
  }, [data.selected]);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, preset }),
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      // Close on success; a future iteration could show toasts
      close();
    } catch (e) {
      console.error(e);
      setError('Failed to start generation');
    } finally {
      setLoading(false);
    }
  }
  return (
    // The AdminAction component provides an API for setting the title and actions of the Action extension wrapper.
    <AdminAction
      primaryAction={
        <Button
          kind="primary"
          loading={loading}
          disabled={!productId}
          onPress={handleGenerate}
        >
          {i18n.translate('primary')}
        </Button>
      }
      secondaryAction={
        <Button
          onPress={() => {
            close();
          }}
        >
          {i18n.translate('secondary')}
        </Button>
      }
    >
      <BlockStack>
        <Text fontWeight="bold">{i18n.translate('name')}</Text>
        <Text>Current product: {productTitle || '...'}</Text>
        <Select
          label={i18n.translate('preset_label')}
          value={preset}
          onChange={(value) => setPreset(value as any)}
          options={[
            {value: 'amazon-clean', label: 'Amazon Clean'},
            {value: 'etsy-cozy', label: 'Etsy Cozy'},
            {value: 'studio-pastel', label: 'Studio Pastel'},
          ]}
        />
        {error ? <Text appearance="critical">{i18n.translate('error_toast')}</Text> : null}
      </BlockStack>
    </AdminAction>
  );
}
