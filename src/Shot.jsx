// A card thumbnail with a dark and a light version (name.jpg and name-light.jpg in public/shots/).
// The CSS shows the one that matches the current theme.
const asset = (path) => `${import.meta.env.BASE_URL}${path}`

export default function Shot({ src }) {
  const props = { alt: '', width: 800, height: 500, loading: 'lazy' }
  return (
    <>
      <img className="shot shot-dark" src={asset(src)} {...props} />
      <img
        className="shot shot-light"
        src={asset(src.replace(/\.jpg$/, '-light.jpg'))}
        {...props}
      />
    </>
  )
}
