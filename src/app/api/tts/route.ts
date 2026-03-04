import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { text, speaker = 'zh_female_vv_uranus_bigtts', speechRate = 0, loudnessRate = 0 } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required parameter: text' },
        { status: 400 }
      );
    }

    // Extract forward headers from the request
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);

    // Initialize TTS client with config and custom headers
    const config = new Config();
    const ttsClient = new TTSClient(config, customHeaders);

    // Synthesize speech with custom parameters
    const response = await ttsClient.synthesize({
      uid: 'user-' + Date.now(),
      text,
      speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
      speechRate: speechRate || 0, // 使用传入的语速参数
      loudnessRate: loudnessRate || 0, // 使用传入的音量参数
    });

    return NextResponse.json({
      audioUri: response.audioUri,
      audioSize: response.audioSize,
    });
  } catch (error) {
    console.error('TTS Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate speech' },
      { status: 500 }
    );
  }
}
