import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { Episode } from './Episode';
const Root = () => (<>
  <Composition id="Lua3D" component={Episode} durationInFrames={860} fps={30} width={1080} height={1920} />
</>);
registerRoot(Root);
