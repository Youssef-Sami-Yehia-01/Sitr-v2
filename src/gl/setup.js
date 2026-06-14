import * as THREE from 'three';

// Must run before ANY THREE.Color is constructed (including module-scope
// constants): the custom shaders are authored in display space, so three's
// default sRGB→linear conversion would shift every color we pick.
THREE.ColorManagement.enabled = false;
