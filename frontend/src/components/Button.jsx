export default function Button({ content, onClick, component: Component = 'button', className = '', ...otherProps }) {
  return (
    <Component className={'button ' + className} onClick={onClick} {...otherProps}>
      {content}
    </Component>
  );
}
