import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '예기치 못한 오류가 발생했습니다.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F3ECDE] text-[#3A2F26]">
          <div className="max-w-md w-full rounded-2xl bg-[#FCF8EF] border border-[#E5DAC5] p-6 shadow-lg text-center space-y-4">
            <h1 className="font-serif-diary text-xl font-bold">
              잠시 화면을 불러오는 데 문제가 생겼어요
            </h1>
            <p className="text-sm text-[#6B5B4D] leading-relaxed">
              네트워크 연결이나 로그인 상태를 확인한 뒤 다시 새로고침해 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#B56547] hover:bg-[#9E5438] cursor-pointer"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
