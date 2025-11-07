
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: process.env.NODE_ENV || 'development',
        },
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    console.error('Health check error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error?.message || 'Health check failed',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}
