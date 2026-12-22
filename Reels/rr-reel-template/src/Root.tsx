import React from 'react';
import { Composition } from 'remotion';
import { Relay, RELAY_FRAMES } from './Relay';
import { CodeMode, CODEMODE_FRAMES } from './CodeMode';
import { Gta6P1, GTA6P1_FRAMES } from './Gta6P1';
import { Gta6P2, GTA6P2_FRAMES } from './Gta6P2';
import { RRReel } from './RRReel';
import { scenes } from './sequence';
import { ClaudeSkills, TOTAL_FRAMES, BW_THEME, RR_THEME } from './ClaudeSkills';
import { DesignSkills, TOTAL_FRAMES as DESIGN_FRAMES } from './DesignSkills';
import { VideoUse, TOTAL_FRAMES as VIDEOUSE_FRAMES } from './VideoUse';
import { Example, TOTAL_FRAMES as EXAMPLE_FRAMES } from './Example';
import { Yap, TOTAL_FRAMES as YAP_FRAMES } from './Yap';
import { PromptReveal, TOTAL_FRAMES as PROMPT_REVEAL_FRAMES } from './PromptReveal';
import { GPT6, TOTAL_FRAMES as GPT6_FRAMES } from './GPT6';
import { LongForm, TOTAL_FRAMES as LONGFORM_FRAMES } from './LongForm';
import { LinkedInTool, TOTAL_FRAMES as LINKEDIN_FRAMES } from './LinkedIn';
import { GoogleAITool, TOTAL_FRAMES as GOOGLEAI_FRAMES } from './GoogleAI';
import { JevModel, TOTAL_FRAMES as JEV_FRAMES } from './JevModel';
import { CaptionMotion, TOTAL_FRAMES as CAPTION_FRAMES } from './CaptionMotion';
import { FlyIntro, TOTAL_FRAMES as INTRO_FRAMES } from './FlyIntro';
import { Jev2, TOTAL_FRAMES as JEV2_FRAMES } from './Jev2';
import { Top6, TOTAL_FRAMES as TOP6_FRAMES } from './Top6';
import { Dots, TOTAL_FRAMES as DOTS_FRAMES } from './Dots';
import { Melies, TOTAL_FRAMES as MELIES_FRAMES } from './Melies';
import { Twenty, TOTAL_FRAMES as TWENTY_FRAMES } from './Twenty';
import { AppleDesign, TOTAL_FRAMES as APPLE_FRAMES } from './AppleDesign';
import { AppleDesignLight, TOTAL_FRAMES as APPLE_LIGHT_FRAMES } from './AppleDesign/light';
import { ClaudeMem, TOTAL_FRAMES as CLAUDEMEM_FRAMES } from './ClaudeMem';
import { BragSkill, TOTAL_FRAMES as BRAG_FRAMES } from './BragSkill';
import { FreeLLM, TOTAL_FRAMES as FREELLM_FRAMES } from './FreeLLM';
import { PromptMotion, TOTAL_FRAMES as PROMPTMOTION_FRAMES } from './PromptMotion';
import { PromptMotionDark, DARK_FRAMES as PROMPTMOTION_DARK_FRAMES } from './PromptMotion/dark';
import { FFmpegCity, FFMPEG_CITY_FRAMES } from './FFmpegCity';
import { StickmanTest, STICKMAN_FRAMES } from './StickmanTest';
import { AgentCraft, AGENTCRAFT_FRAMES } from './AgentCraft';
import { Shaders, ShadersV2, SHADERS_FRAMES } from './Shaders';
import { StickmanDirector, STICKMAN_VD_FRAMES } from './StickmanDirector';
import { Handover, HANDOVER_FRAMES } from './Handover';
import { Type8Demo, TYPE8DEMO_FRAMES } from './Type8Demo';
import { BeforeVibe, BEFOREVIBE_FRAMES } from './BeforeVibe';
import { AiSideEffects, AISIDEEFFECTS_FRAMES } from './AiSideEffects';
import { SaasSecurity, SAASSECURITY_FRAMES } from './SaasSecurity';
import { ChatbotKeys, CHATBOTKEYS_FRAMES } from './ChatbotKeys';
import { AlphaGen, ALPHAGEN_FRAMES } from './AlphaGen';
import { PngSvg, PNGSVG_FRAMES } from './PngSvg';
import { BestCloningCaptionMotion, TOTAL_FRAMES as BEST_CLONING_FRAMES } from './BestCloning';
import { ColdOpen, EP1, EP1_FRAMES, TOTAL_FRAMES as COLDOPEN_FRAMES } from './ColdOpen';
import { RREndScreenLandscape, RREndScreenVertical, END_FRAMES } from './RREndScreen';
import { Blamed, BLAMED_FRAMES } from './Blamed';
import { OneInsult, ONEINSULT_FRAMES } from './OneInsult';
import { RgpIntro, RGPINTRO_FRAMES } from './RgpIntro';
import { RgpColdOpen, COLDOPEN_FRAMES as RGP_COLDOPEN_FRAMES } from './RgpIntro/coldopen';
import { RgpEp2, RGPEP2_FRAMES } from './RgpEp2';
import { PrivateLm, PRIVATELM_FRAMES } from './PrivateLm';
import { SolarisLook, SOLARIS_LOOK_FRAMES } from './Solaris/look';
import { SixDeg, SIXDEG_FRAMES } from './SixDeg';
import { SixDeg2, SIXDEG2_FRAMES } from './SixDeg2';
import { SolarisA, SolarisB, SOLARIS_A_FRAMES, SOLARIS_B_FRAMES } from './Solaris';
import { Hype078, HYPE078_FRAMES } from './Hype078';
import { Opus079, OPUS079_FRAMES } from './Opus079';
import { Harness082Cards, HARNESS082_CARDS_FRAMES } from './Harness082';
import { Harness082, HARNESS082_FRAMES } from './Harness082/film';
import { Hackathon085Cards, HACKATHON085_CARDS_FRAMES } from './Hackathon085';
import { Hackathon085, HACKATHON085_FRAMES } from './Hackathon085/film';
import { Fast086Cards, Fast086Sheet, FAST086_CARDS_FRAMES, FAST086_SHEET_FRAMES } from './Fast086';
import { Fast086, FAST086_FRAMES } from './Fast086/film';
import { Forma087, FORMA087_FRAMES } from './Forma087/film';
import { Forma087Cards, Forma087Sheet, FORMA087_CARDS_FRAMES, FORMA087_SHEET_FRAMES } from './Forma087';
import { Figma121Cards, Figma121Sheet, FIGMA121_CARDS_FRAMES, FIGMA121_SHEET_FRAMES } from './Figma121';
import { Figma121, FIGMA121_FRAMES } from './Figma121/film';
import { Juice123, JUICE123_FRAMES } from './Juice123/film';
import { Memora122, MEMORA122_FRAMES } from './Memora122/film';
import { Memora125, MEMORA125_FRAMES } from './Memora125/film';
import { BuildWithAI, calculateBwaiMetadata, defaultBwaiProps } from './BuildWithAI/film';
import { Stack088Cards, Stack088Sheet, STACK088_CARDS_FRAMES, STACK088_SHEET_FRAMES } from './Stack088';
import { Stack088, STACK088_FRAMES } from './Stack088/film';
import { ChecklistB, calculateChecklistBMetadata, defaultChecklistBProps } from './ChecklistB/film';
import { Lattice083, LATTICE083_FRAMES } from './Lattice083/film';
import { BrainBox084Cards, BRAINBOX084_CARDS_FRAMES, BrainBox084Sheet, SHEET_W as B084_SHEET_W, SHEET_H as B084_SHEET_H } from './BrainBox084';
import { Lattice083Cards, LATTICE083_CARDS_FRAMES, Lattice083Sheet, SHEET_W as L083_SHEET_W, SHEET_H as L083_SHEET_H } from './Lattice083';
import { Faceless, calculateFacelessMetadata, defaultFacelessProps } from './Faceless';
import { MotionBuilder } from './MotionBuilder';
import { VIDEOS as MB_VIDEOS } from './MotionBuilder/videos';
import { Jobs162, JOBS162_FRAMES, JOBS162_V3_FRAMES } from './Jobs162';
import {
  SnoteAgentsPOV,
  SnoteAgentsPOVNative,
  SNOTE_POV_TOTAL_FRAMES,
  SNOTE_FILM_FRAMES,
} from './SnoteAgentsPOV';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SnoteAgentsPOV"
        component={SnoteAgentsPOV}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SNOTE_POV_TOTAL_FRAMES}
      />
      <Composition
        id="SnoteAgentsPOVNative"
        component={SnoteAgentsPOVNative}
        width={1178}
        height={1720}
        fps={30}
        durationInFrames={SNOTE_FILM_FRAMES}
      />
      <Composition
        id="EP1"
        component={EP1}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={EP1_FRAMES}
      />
      <Composition
        id="ColdOpen"
        component={ColdOpen}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={COLDOPEN_FRAMES}
      />
      <Composition
        id="RRReel"
        component={RRReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={scenes.reduce((total, scene) => total + Math.round(scene.duration * 30), 0)}
      />
      <Composition
        id="Yap"
        component={Yap}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={YAP_FRAMES}
      />
      <Composition
        id="Example"
        component={Example}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={EXAMPLE_FRAMES}
      />
      <Composition
        id="VideoUse"
        component={VideoUse}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={VIDEOUSE_FRAMES}
      />
      {/* 004 GPT 6 Astra. Type 1.2 plus a visual reference layer. */}
      <Composition
        id="GPT6"
        component={GPT6}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={GPT6_FRAMES}
      />
      {/* 006 cold open. Evidence board plus title-sequence aggression, cut to
          the measured drum grid of intro music.wav. */}
      <Composition
        id="FlyIntro"
        component={FlyIntro}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={INTRO_FRAMES}
      />
      {/* Type 6, Caption Motion. 16:9 master. Type 5's reframing plus a caption
          system that is the subject rather than the label. */}
      <Composition
        id="CaptionMotion"
        component={CaptionMotion}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={CAPTION_FRAMES}
      />
      <Composition
        id="BestCloningCaptionMotion"
        component={BestCloningCaptionMotion}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={BEST_CLONING_FRAMES}
      />
      <Composition
        id="RREndScreenLandscape"
        component={RREndScreenLandscape}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={END_FRAMES}
      />
      <Composition
        id="RREndScreenVertical"
        component={RREndScreenVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={END_FRAMES}
      />
      {/* Type 5, In-Frame Motion. The recording is never cut out of its room;
          the edit reframes it between 16:9, 1:1 and 4:5 on one shared bottom
          edge, and the motion design works around it. */}
      <Composition
        id="LinkedInTool"
        component={LinkedInTool}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={LINKEDIN_FRAMES}
      />
      {/* Type 5: Google AI Hacked Three Companies */}
      <Composition
        id="GoogleAI"
        component={GoogleAITool}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={GOOGLEAI_FRAMES}
      />
      {/* Type 1: Jev Model (50/50 Split Layout) */}
      <Composition
        id="JevModel"
        component={JevModel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={JEV_FRAMES}
      />
      {/* Jev 2: Architecture-driven motion design */}
      <Composition
        id="Jev2"
        component={Jev2}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={JEV2_FRAMES}
      />
      {/* Type 7, second build: Top 6 Repos of the Week */}
      <Composition
        id="Top6"
        component={Top6}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TOP6_FRAMES}
      />
      <Composition
        id="Dots"
        component={Dots}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={DOTS_FRAMES}
      />
      <Composition
        id="Melies"
        component={Melies}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={MELIES_FRAMES}
      />
      <Composition
        id="Twenty"
        component={Twenty}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TWENTY_FRAMES}
      />
      <Composition
        id="AppleDesign"
        component={AppleDesign}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={APPLE_FRAMES}
      />
      <Composition
        id="AppleDesignLight"
        component={AppleDesignLight}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={APPLE_LIGHT_FRAMES}
      />
      <Composition
        id="ClaudeMem"
        component={ClaudeMem}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={CLAUDEMEM_FRAMES}
      />
      <Composition
        id="BragSkill"
        component={BragSkill}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={BRAG_FRAMES}
      />
      <Composition
        id="FreeLLM"
        component={FreeLLM}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={FREELLM_FRAMES}
      />
      <Composition
        id="PromptMotion"
        component={PromptMotion}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={PROMPTMOTION_FRAMES}
      />
      <Composition
        id="PromptMotionDark"
        component={PromptMotionDark}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={PROMPTMOTION_DARK_FRAMES}
      />
      <Composition
        id="FFmpegCity"
        component={FFmpegCity}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={FFMPEG_CITY_FRAMES}
      />
      <Composition
        id="StickmanTest"
        component={StickmanTest}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={STICKMAN_FRAMES}
      />
      <Composition
        id="AgentCraft"
        component={AgentCraft}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={AGENTCRAFT_FRAMES}
      />
      <Composition
        id="SaasSecurity"
        component={SaasSecurity}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SAASSECURITY_FRAMES}
        defaultProps={{ guides: false }}
      />
      <Composition
        id="ChatbotKeys"
        component={ChatbotKeys}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={CHATBOTKEYS_FRAMES}
        defaultProps={{ guides: false }}
      />
      <Composition
        id="BeforeVibe"
        component={BeforeVibe}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={BEFOREVIBE_FRAMES}
        defaultProps={{ guides: false }}
      />
      <Composition
        id="AiSideEffects"
        component={AiSideEffects}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={AISIDEEFFECTS_FRAMES}
        defaultProps={{ guides: false }}
      />
      <Composition
        id="Type8Demo"
        component={Type8Demo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TYPE8DEMO_FRAMES}
        defaultProps={{ guides: false }}
      />
      <Composition
        id="Handover"
        component={Handover}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={HANDOVER_FRAMES}
      />
      <Composition
        id="StickmanDirector"
        component={StickmanDirector}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={STICKMAN_VD_FRAMES}
      />
      <Composition
        id="AlphaGen"
        component={AlphaGen}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={ALPHAGEN_FRAMES}
      />
      <Composition
        id="PngSvg"
        component={PngSvg}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={PNGSVG_FRAMES}
      />
      <Composition
        id="Shaders"
        component={Shaders}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SHADERS_FRAMES}
      />
      <Composition
        id="ShadersV2"
        component={ShadersV2}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SHADERS_FRAMES}
      />
      <Composition
        id="DesignSkills"
        component={DesignSkills}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={DESIGN_FRAMES}
      />
      {/* Type 1.2. Same component, same beats, light ground. */}
      <Composition
        id="DesignSkillsLight"
        component={DesignSkills}
        defaultProps={{ theme: 'light' as const }}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={DESIGN_FRAMES}
      />
      <Composition
        id="PromptReveal"
        component={PromptReveal}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={PROMPT_REVEAL_FRAMES}
      />
      {/* Type 4, Long Form Edit. 16:9 master for YouTube.
          The only landscape composition in the kit. Timeline is generated,
          see tools/type4/. */}
      {/* Type 10 White Studio, first build: 033 Who Gets Blamed. Placeholder plate until Flow lands. */}
      <Composition id="Relay" component={Relay} width={1080} height={1920} fps={30} durationInFrames={RELAY_FRAMES} />
      <Composition id="CodeMode" component={CodeMode} width={1080} height={1920} fps={30} durationInFrames={CODEMODE_FRAMES} />
      <Composition id="Gta6P1" component={Gta6P1} width={1080} height={1920} fps={30} durationInFrames={GTA6P1_FRAMES} />
      <Composition id="Gta6P2" component={Gta6P2} width={1080} height={1920} fps={30} durationInFrames={GTA6P2_FRAMES} />
      <Composition id="RgpIntro" component={RgpIntro} width={1080} height={1920} fps={30} durationInFrames={RGPINTRO_FRAMES} />
      <Composition id="RgpColdOpen" component={RgpColdOpen} width={1920} height={1080} fps={30} durationInFrames={RGP_COLDOPEN_FRAMES} />
      <Composition id="RgpEp2" component={RgpEp2} width={1080} height={1920} fps={30} durationInFrames={RGPEP2_FRAMES} />
      <Composition id="PrivateLm" component={PrivateLm} width={1080} height={1920} fps={30} durationInFrames={PRIVATELM_FRAMES} />
      <Composition id="SolarisLook" component={SolarisLook} width={1080} height={1920} fps={30} durationInFrames={SOLARIS_LOOK_FRAMES} />
      <Composition id="SixDeg" component={SixDeg} width={1080} height={1920} fps={30} durationInFrames={SIXDEG_FRAMES} />
      <Composition id="SixDeg2" component={SixDeg2} width={1080} height={1920} fps={30} durationInFrames={SIXDEG2_FRAMES} />
      <Composition id="SolarisA" component={SolarisA} width={1080} height={1920} fps={30} durationInFrames={SOLARIS_A_FRAMES} />
      <Composition id="SolarisB" component={SolarisB} width={1080} height={1920} fps={30} durationInFrames={SOLARIS_B_FRAMES} />
      <Composition id="Hype078" component={Hype078} width={1080} height={1920} fps={30} durationInFrames={HYPE078_FRAMES} />
      {MB_VIDEOS.map((v) => (
        <Composition key={v.comp} id={v.comp} component={MotionBuilder} width={1080} height={1920} fps={v.fps} durationInFrames={v.frames} defaultProps={{ v }} />
      ))}
      <Composition id="Opus079" component={Opus079} width={1080} height={1920} fps={30} durationInFrames={OPUS079_FRAMES} />
      <Composition id="Harness082" component={Harness082} width={1080} height={1920} fps={30} durationInFrames={HARNESS082_FRAMES} />
      <Composition id="Lattice083" component={Lattice083} width={1080} height={1920} fps={30} durationInFrames={LATTICE083_FRAMES} />
      <Composition id="Lattice083Cards" component={Lattice083Cards} width={1080} height={1920} fps={30} durationInFrames={LATTICE083_CARDS_FRAMES} />
      <Composition id="Lattice083Sheet" component={Lattice083Sheet} width={Math.round(L083_SHEET_W)} height={Math.round(L083_SHEET_H)} fps={30} durationInFrames={1} />
      <Composition id="BrainBox084Cards" component={BrainBox084Cards} width={1080} height={1920} fps={30} durationInFrames={BRAINBOX084_CARDS_FRAMES} />
      <Composition id="BrainBox084Sheet" component={BrainBox084Sheet} width={Math.round(B084_SHEET_W)} height={Math.round(B084_SHEET_H)} fps={30} durationInFrames={1} />
      <Composition id="Harness082Cards" component={Harness082Cards} width={1080} height={1920} fps={30} durationInFrames={HARNESS082_CARDS_FRAMES} />
      <Composition id="Hackathon085" component={Hackathon085} width={1080} height={1920} fps={30} durationInFrames={HACKATHON085_FRAMES} />
      <Composition id="Hackathon085Cards" component={Hackathon085Cards} width={1080} height={1920} fps={30} durationInFrames={HACKATHON085_CARDS_FRAMES} />
      <Composition id="Fast086" component={Fast086} width={1080} height={1920} fps={30} durationInFrames={FAST086_FRAMES} />
      <Composition id="Fast086Cards" component={Fast086Cards} width={1080} height={1920} fps={30} durationInFrames={FAST086_CARDS_FRAMES} />
      <Composition id="Fast086Sheet" component={Fast086Sheet} width={1080} height={1920} fps={30} durationInFrames={FAST086_SHEET_FRAMES} />
      <Composition id="Forma087" component={Forma087} width={1080} height={1920} fps={30} durationInFrames={FORMA087_FRAMES} />
      <Composition id="Forma087Cards" component={Forma087Cards} width={1080} height={1920} fps={30} durationInFrames={FORMA087_CARDS_FRAMES} />
      <Composition id="Forma087Sheet" component={Forma087Sheet} width={1080} height={1920} fps={30} durationInFrames={FORMA087_SHEET_FRAMES} />
      <Composition id="Figma121" component={Figma121} width={1080} height={1920} fps={30} durationInFrames={FIGMA121_FRAMES} />
      <Composition id="Juice123" component={Juice123} width={1080} height={1920} fps={30} durationInFrames={JUICE123_FRAMES} />
      <Composition id="Memora122" component={Memora122} width={1080} height={1920} fps={30} durationInFrames={MEMORA122_FRAMES} />
      <Composition id="Memora125" component={Memora125} width={1080} height={1920} fps={30} durationInFrames={MEMORA125_FRAMES} />
      <Composition id="Faceless" component={Faceless} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={defaultFacelessProps} calculateMetadata={calculateFacelessMetadata} />
      <Composition id="BuildWithAI" component={BuildWithAI} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={defaultBwaiProps} calculateMetadata={calculateBwaiMetadata} />
      <Composition id="Figma121Cards" component={Figma121Cards} width={1080} height={1920} fps={30} durationInFrames={FIGMA121_CARDS_FRAMES} />
      <Composition id="Figma121Sheet" component={Figma121Sheet} width={1080} height={1920} fps={30} durationInFrames={FIGMA121_SHEET_FRAMES} />
      <Composition id="ChecklistB" component={ChecklistB} width={1080} height={1920} fps={30} durationInFrames={900} defaultProps={defaultChecklistBProps} calculateMetadata={calculateChecklistBMetadata} />
      <Composition id="Stack088" component={Stack088} width={1080} height={1920} fps={30} durationInFrames={STACK088_FRAMES} />
      <Composition id="Stack088Cards" component={Stack088Cards} width={1080} height={1920} fps={30} durationInFrames={STACK088_CARDS_FRAMES} />
      <Composition id="Stack088Sheet" component={Stack088Sheet} width={1080} height={1920} fps={30} durationInFrames={STACK088_SHEET_FRAMES} />
      <Composition id="OneInsult" component={OneInsult} width={1080} height={1920} fps={30} durationInFrames={ONEINSULT_FRAMES} />
      <Composition id="Blamed" component={Blamed} width={1080} height={1920} fps={30} durationInFrames={BLAMED_FRAMES} />
      <Composition id="Jobs162" component={Jobs162} width={1920} height={1080} fps={30} durationInFrames={JOBS162_FRAMES} />
      <Composition id="Jobs162V3" component={Jobs162} width={1920} height={1080} fps={30} durationInFrames={JOBS162_V3_FRAMES} defaultProps={{ v3: true }} />
      <Composition
        id="LongForm"
        component={LongForm}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={LONGFORM_FRAMES}
      />
      <Composition
        id="ClaudeSkillsBW"
        component={ClaudeSkills}
        defaultProps={{ theme: BW_THEME }}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TOTAL_FRAMES}
      />
      <Composition
        id="ClaudeSkillsRR"
        component={ClaudeSkills}
        defaultProps={{ theme: RR_THEME }}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TOTAL_FRAMES}
      />
    </>
  );
};
