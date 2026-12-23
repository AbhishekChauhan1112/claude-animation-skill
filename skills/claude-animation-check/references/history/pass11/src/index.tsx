import React from 'react';
import {registerRoot,Composition} from 'remotion';
import {Gatehouse} from './Gatehouse';
const Root=()=> <Composition id="Gatehouse" component={Gatehouse} width={1080} height={1920} durationInFrames={615} fps={30} defaultProps={{pass:11}}/>;
registerRoot(Root);
