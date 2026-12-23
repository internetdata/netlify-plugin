import type { Config } from '@netlify/functions';

import { readVisitor } from '../../lib/record.ts';

export const config: Config = {
    path: '/api/visitor',
};

/** The visitor behind this request, as the edge function found them. */
export default function visitor(request: Request): Response {
    return Response.json(readVisitor(request.headers) ?? null, { headers: { 'cache-control': 'no-store' } });
}
