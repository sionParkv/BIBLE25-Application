declare module '*.svg' {
  const value: React.FunctionComponent<React.SVGAttributes<SVGElement>> | ImageSourcePropType;
  export default value;
}
