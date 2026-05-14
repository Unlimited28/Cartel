import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { endpoint: endpointRaw, ...params } = req.query;
  const endpoint = (endpointRaw as string || '').replace(/^\//, '');
  const queryString = new URLSearchParams(params as Record<string, string>).toString();
  const url = `https://cartelempire.online/api/${endpoint}?${queryString}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(response.status).json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
