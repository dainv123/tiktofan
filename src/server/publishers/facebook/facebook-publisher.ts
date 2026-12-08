import { readFile } from 'fs/promises';
import {
  ApiErrorCode,
  DefaultFacebookScopes,
  FacebookGraphVersion,
} from '@/server/constants';
import { getEnv, getFacebookScopes } from '@/server/lib/env';
import { AppError } from '@/server/lib/errors';

export interface FacebookPage {
  id: string;
  name: string;
  accessToken: string;
}

export class FacebookPublisher {
  getOAuthUrl(state: string): string {
    const env = getEnv();
    if (!env.FACEBOOK_APP_ID) {
      throw new AppError(
        ApiErrorCode.BadRequest,
        'FACEBOOK_APP_ID is not configured',
        500,
      );
    }
    const scopes = getFacebookScopes().join(',');
    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      redirect_uri: env.FACEBOOK_REDIRECT_URI,
      state,
      scope: scopes || DefaultFacebookScopes.join(','),
      response_type: 'code',
    });
    return `https://www.facebook.com/${FacebookGraphVersion}/dialog/oauth?${params}`;
  }

  async exchangeCode(code: string): Promise<string> {
    const env = getEnv();
    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      client_secret: env.FACEBOOK_APP_SECRET,
      redirect_uri: env.FACEBOOK_REDIRECT_URI,
      code,
    });
    const res = await fetch(
      `https://graph.facebook.com/${FacebookGraphVersion}/oauth/access_token?${params}`,
    );
    const body = (await res.json()) as {
      access_token?: string;
      error?: { message?: string };
    };
    if (!body.access_token) {
      throw new AppError(
        ApiErrorCode.FacebookNotConnected,
        body.error?.message || 'Facebook token exchange failed',
        400,
        body,
      );
    }
    return body.access_token;
  }

  async listPages(userToken: string): Promise<FacebookPage[]> {
    const res = await fetch(
      `https://graph.facebook.com/${FacebookGraphVersion}/me/accounts?fields=id,name,access_token&limit=100`,
      { headers: { Authorization: `Bearer ${userToken}` } },
    );
    const body = (await res.json()) as {
      data?: Array<{ id: string; name: string; access_token: string }>;
      error?: { message?: string };
    };
    if (!res.ok || !body.data) {
      throw new AppError(
        ApiErrorCode.FacebookNotConnected,
        body.error?.message || 'Could not list Facebook Pages',
        400,
        body,
      );
    }
    return body.data.map((p) => ({
      id: p.id,
      name: p.name,
      accessToken: p.access_token,
    }));
  }

  async publishVideo(input: {
    pageId: string;
    pageAccessToken: string;
    filePath: string;
    description: string;
  }): Promise<{ postId: string; permalink?: string }> {
    const buffer = await readFile(input.filePath);
    const form = new FormData();
    form.set('description', input.description);
    form.set('access_token', input.pageAccessToken);
    form.set(
      'source',
      new Blob([Uint8Array.from(buffer)], { type: 'video/mp4' }),
      pathBasename(input.filePath),
    );

    const res = await fetch(
      `https://graph.facebook.com/${FacebookGraphVersion}/${input.pageId}/videos`,
      { method: 'POST', body: form },
    );
    const body = (await res.json()) as {
      id?: string;
      error?: { message?: string; code?: number };
    };

    if (!res.ok || !body.id) {
      throw new AppError(
        ApiErrorCode.FacebookUploadFailed,
        body.error?.message || 'Facebook video upload failed',
        502,
        body,
      );
    }

    const permalink = await this.fetchPermalink(
      body.id,
      input.pageAccessToken,
    ).catch(() => undefined);

    return { postId: body.id, permalink };
  }

  private async fetchPermalink(
    videoId: string,
    token: string,
  ): Promise<string | undefined> {
    const res = await fetch(
      `https://graph.facebook.com/${FacebookGraphVersion}/${videoId}?fields=permalink_url`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const body = (await res.json()) as { permalink_url?: string };
    if (!body.permalink_url) return undefined;
    if (body.permalink_url.startsWith('http')) return body.permalink_url;
    return `https://www.facebook.com${body.permalink_url}`;
  }
}

function pathBasename(filePath: string): string {
  const parts = filePath.split(/[/\\]/);
  return parts[parts.length - 1] || 'video.mp4';
}

export const facebookPublisher = new FacebookPublisher();
