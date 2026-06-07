export type BoardTheme = {
  id: string;
  name: string;
  className: string;
  assets: {
    floor: string;
    wall: string;
    target: string;
    box: string;
    boxOnTarget: string;
    player: string;
  };
};
