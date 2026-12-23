import * as v from 'valibot';

const ProfileSchema = v.object({
  displayName: v.pipe(v.string(), v.minLength(1)),
  username: v.pipe(v.string(), v.regex(/^[a-z_][a-z0-9_-]{0,31}$/)),
  hostname: v.pipe(v.string(), v.regex(/^[a-z0-9][a-z0-9-]{0,62}$/)),
  /** Path relative to packages/content. */
  avatar: v.pipe(v.string(), v.minLength(1)),
});

export type Profile = v.InferOutput<typeof ProfileSchema>;

export function parseProfile(raw: unknown): Profile {
  return v.parse(ProfileSchema, raw);
}
