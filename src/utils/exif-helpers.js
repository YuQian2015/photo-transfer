/**
 * EXIF 标签值提取工具函数
 */

/**
 * 提取标签的描述/字符串值
 */
function getVal(tag) {
  if (!tag) return null;
  if (typeof tag === 'string' || typeof tag === 'number') return tag;
  if (tag.description !== undefined) return tag.description;
  if (tag.value !== undefined) {
    if (Array.isArray(tag.value)) return tag.value.join(', ');
    return tag.value;
  }
  return null;
}

/**
 * 提取标签的数值
 */
function getNum(tag) {
  if (!tag) return null;
  if (typeof tag === 'number') return tag;
  if (tag.value !== undefined && typeof tag.value === 'number') return tag.value;
  return null;
}

/**
 * 从对象中按映射提取一组值
 */
function extractGroup(obj, mapping) {
  if (!obj) return {};
  const result = {};
  for (const [key, alias] of Object.entries(mapping)) {
    result[alias] = getVal(obj[key]);
  }
  return result;
}

module.exports = { getVal, getNum, extractGroup };
