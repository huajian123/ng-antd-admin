function camelCase(value: string): string {
  // 匹配 kebab-case 中连字符后的字符，例如 weak-theme -> weakTheme。
  return value.replace(/-\w/g, (_r, i) => value.charAt(i + 1).toUpperCase());
}

function upperCamelCase(value: string): string {
  const camelCased = camelCase(value);
  return camelCased.charAt(0).toUpperCase() + camelCased.slice(1);
}

const fnKebabCase = function kebabCase(value: string): string {
  // 数字结尾与字母分界需要额外处理，例如 user2Name -> user-2-name。
  return value
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([0-9])([a-zA-Z]+)$/g, '-$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
};

export { fnKebabCase };
