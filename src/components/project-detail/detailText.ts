export function formatDetailText(text: string) {
  return text
    .replace(/(\p{Script=Han})([\p{Script=Latin}\p{Nd}])/gu, '$1 $2')
    .replace(/([\p{Script=Latin}\p{Nd}])(\p{Script=Han})/gu, '$1 $2')
}
