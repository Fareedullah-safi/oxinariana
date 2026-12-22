export default function RichContent({ value, as: Tag = "div", inline = false, className = "" }) {
  if (!value) return null;
  const html = inline ? value.replace(/<\/?p(\s[^>]*)?>/gi, "") : value;
  return <Tag className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
