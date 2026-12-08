import { buildWispClient } from "@wisp-cms/client";

export const wisp = buildWispClient({
  blogId: process.env.WISP_BLOGID,
});

export async function getWispPosts(limit = 50) {
  try {
    const result = await wisp.getPosts({ limit });
    return result?.posts || [];
  } catch {
    return [];
  }
}

export async function getWispPost(slug) {
  try {
    const result = await wisp.getPost(slug);
    return result?.post || null;
  } catch {
    return null;
  }
}
