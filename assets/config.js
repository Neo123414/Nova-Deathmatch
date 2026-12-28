/* ==========================================================
   NOVA WEBSITE: the only file you edit when deploying.
   Everything here is public, so never put a password, token
   or webhook in it.
   ========================================================== */
window.NOVA = {
  // The nova-api resource on your game server.
  // It is reached through the Cloudflare tunnel in D:/Nova/Tunnel.
  api: 'https://api.gta5nova.online/nova-api',

  // What players type into FiveM, and what the Play buttons open.
  connect: 'gta5nova.online',

  // This site's own address, used in invite links.
  site: 'https://gta5nova.online',

  discord: 'https://discord.gg/jAE253ycge',

  // Making an account on this website. false = the site says it is coming soon.
  // The server has its own switch, Config.AllowSignup in nova-api/config.lua. Change both.
  signup: false,

  // Social links in the footer. Leave a url empty to hide it.
  socials: [
    { label: 'Discord', url: 'https://discord.gg/jAE253ycge' },
    { label: 'YouTube', url: '' },
    { label: 'TikTok', url: '' },
    { label: 'Instagram', url: '' },
  ],

  // Seconds between live updates while the page is open and visible.
  refresh: 10,

  // Shown while the game server cannot be reached.
  fallbackMax: 128,

  // Store prices for visitors who are not signed in yet. Keep them the same as
  // Config.Pricing in nova-api. Once somebody signs in, the server's own numbers are used.
  pricing: {
    rate: 100, min: 100, max: 50000, step: 100,
    tiers: [{ from: 1000, bonusPct: 5 }, { from: 2500, bonusPct: 10 }, { from: 5000, bonusPct: 15 }, { from: 10000, bonusPct: 25 }],
    presets: [500, 1000, 2500, 5000, 10000],
  },
};
