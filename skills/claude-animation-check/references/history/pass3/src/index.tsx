import React from 'react';
import {registerRoot,Composition} from 'remotion';
import {Gatehouse} from './Gatehouse';
const Root=()=> <Composition id="Gatehouse" component={Gatehouse} width={1080} height={1920} durationInFrames={570} fps={30} defaultProps={{pass:3}}/>;
registerRoot(Root);
