/**
 * A season file kept in the media bucket. The API answers with a redirect to
 * a short-lived signed URL, so images, video and GLTF loaders can use the path
 * directly. The ids are the production asset ids in docs/royal-knights-trials.md.
 */
export function packAsset(pack: string, id: string) {
  return '/api/v1/story/packs/' + encodeURIComponent(pack) + '/assets/' + encodeURIComponent(id);
}

const packAssetPath = /^\/api\/v1\/story\/packs\/[a-z0-9-]+\/assets\/[a-z0-9_]+$/;

export function isPackAsset(value: string) {
  return packAssetPath.test(value);
}
