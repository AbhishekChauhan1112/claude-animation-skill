import React from 'react';
import {registerRoot,Composition} from 'remotion';
import {Episode} from './Episode';
const Root=()=> <Composition id="Episode" component={Episode} width={1080} height={1920} durationInFrames={1800} fps={30} />;
registerRoot(Root);
