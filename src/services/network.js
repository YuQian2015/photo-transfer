const os = require('os');
const config = require('../config');

/**
 * 获取本机局域网 IPv4 地址
 * 自动排除虚拟网卡，优先选择常见局域网网段
 */
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        candidates.push({
          name,
          address: iface.address,
          netmask: iface.netmask,
        });
      }
    }
  }

  // 优先：192.168.x.x / 255.255.255.0，排除虚拟网卡
  const preferred = candidates.find(c => {
    const n = c.name.toLowerCase();
    const isVirtual = config.virtualNetworkKeywords.some(kw => n.includes(kw));
    return (
      c.address.startsWith('192.168.') &&
      c.netmask === '255.255.255.0' &&
      !isVirtual
    );
  });
  if (preferred) return preferred.address;

  // 其次：任意 192.168.x.x 或 10.x.x.x
  const fallback = candidates.find(
    c => c.address.startsWith('192.168.') || c.address.startsWith('10.')
  );
  if (fallback) return fallback.address;

  // 兜底
  return candidates.length > 0 ? candidates[0].address : '127.0.0.1';
}

module.exports = { getLocalIP };
