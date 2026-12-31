import { env } from '$env/dynamic/private'

export function clientIP(request, getClientAddress) {
  const header = env.TRUSTED_IP_HEADER;
  return (header && request.headers.get(header)) || getClientAddress();
}