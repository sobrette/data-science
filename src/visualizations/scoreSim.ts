export { normalSampler, seededRandom } from '../lib/stats';
/** Map a latent normal score onto (0, 1) like a probability. */
export const sigmoidish = (z: number) => 1 / (1 + Math.exp(-z));
