// mapshaper ne publie pas de types : seule l'API utilisée par le pipeline est déclarée.
declare module "mapshaper" {
  const mapshaper: {
    applyCommands(
      commands: string,
      input: Record<string, unknown>,
    ): Promise<Record<string, Buffer | string>>;
  };
  export default mapshaper;
}
