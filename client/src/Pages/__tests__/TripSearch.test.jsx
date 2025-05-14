import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TripSearch from '../TripSearch';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

describe('TripSearch 组件', () => {
  beforeEach(() => {
    // 设置默认的 API 响应
    mockApiResponse('get', '/api/cities', mockData.cities);
    mockApiResponse('get', '/api/trips', [mockData.trip]);
  });

  it('应该正确渲染搜索表单', () => {
    renderWithRouter(<TripSearch />);
    
    expect(screen.getByLabelText(/出发地/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/目的地/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/出发时间/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /搜索/i })).toBeInTheDocument();
  });

  it('应该能够执行搜索并显示结果', async () => {
    renderWithRouter(<TripSearch />);
    
    // 填写搜索表单
    await userEvent.type(screen.getByLabelText(/出发地/i), 'Auckland');
    await userEvent.type(screen.getByLabelText(/目的地/i), 'Wellington');
    await userEvent.type(screen.getByLabelText(/出发时间/i), '2024-03-25');
    
    // 点击搜索按钮
    await userEvent.click(screen.getByRole('button', { name: /搜索/i }));
    
    // 验证结果
    await waitFor(() => {
      expect(screen.getByText(/Auckland/i)).toBeInTheDocument();
      expect(screen.getByText(/Wellington/i)).toBeInTheDocument();
      expect(screen.getByText(/50/i)).toBeInTheDocument();
    });
  });

  it('应该能够按价格排序', async () => {
    renderWithRouter(<TripSearch />);
    
    // 执行搜索
    await userEvent.type(screen.getByLabelText(/出发地/i), 'Auckland');
    await userEvent.type(screen.getByLabelText(/目的地/i), 'Wellington');
    await userEvent.click(screen.getByRole('button', { name: /搜索/i }));
    
    // 点击价格排序
    await userEvent.click(screen.getByRole('button', { name: /价格/i }));
    
    // 验证排序结果
    await waitFor(() => {
      const prices = screen.getAllByText(/\$\d+/);
      expect(prices[0].textContent).toBe('$50');
    });
  });

  it('应该处理空搜索结果', async () => {
    // 模拟空结果
    mockApiResponse('get', '/api/trips', []);
    
    renderWithRouter(<TripSearch />);
    
    // 执行搜索
    await userEvent.type(screen.getByLabelText(/出发地/i), 'Auckland');
    await userEvent.type(screen.getByLabelText(/目的地/i), 'Wellington');
    await userEvent.click(screen.getByRole('button', { name: /搜索/i }));
    
    // 验证空结果提示
    await waitFor(() => {
      expect(screen.getByText(/没有找到符合条件的行程/i)).toBeInTheDocument();
    });
  });

  it('应该验证时间输入', async () => {
    renderWithRouter(<TripSearch />);
    
    // 输入过去的时间
    await userEvent.type(screen.getByLabelText(/出发时间/i), '2023-01-01');
    await userEvent.click(screen.getByRole('button', { name: /搜索/i }));
    
    // 验证错误提示
    await waitFor(() => {
      expect(screen.getByText(/请选择未来的时间/i)).toBeInTheDocument();
    });
  });

  it('应该处理 API 错误', async () => {
    // 模拟 API 错误
    axios.get.mockRejectedValueOnce(new Error('API Error'));
    
    renderWithRouter(<TripSearch />);
    
    // 执行搜索
    await userEvent.type(screen.getByLabelText(/出发地/i), 'Auckland');
    await userEvent.type(screen.getByLabelText(/目的地/i), 'Wellington');
    await userEvent.click(screen.getByRole('button', { name: /搜索/i }));
    
    // 验证错误提示
    await waitFor(() => {
      expect(screen.getByText(/搜索失败，请稍后重试/i)).toBeInTheDocument();
    });
  });
});
