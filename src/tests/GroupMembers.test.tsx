import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import { renderWithProviders } from './test-utils';
import { MemberList } from '../components/group/MemberList';
import { AddMemberModal } from '../components/group/AddMemberModal';
import { LeaveGroupModal } from '../components/group/LeaveGroupModal';
import { resolveAddMembersErrorMessage } from '../features/conversations/useAddMembers';
import { conversationsApi } from '../features/conversations/conversations.api';
import { usersApi } from '../features/users/users.api';
import { useAuthStore } from '../stores/authStore';

vi.mock('../features/conversations/conversations.api', () => ({
  conversationsApi: {
    getMembers: vi.fn(),
    addMembers: vi.fn(),
    removeMember: vi.fn(),
    updateMemberRole: vi.fn(),
    leaveGroup: vi.fn(),
  },
}));

vi.mock('../features/users/users.api', () => ({
  usersApi: {
    getAllUsers: vi.fn(),
  },
}));

describe('Group Members UI & Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'u1',
        email: 'owner@example.com',
        name: 'Alice Owner',
        status: 'online',
        createdAt: '2026-01-01T00:00:00Z',
      },
      isAuthenticated: true,
    });
  });

  it('MemberList renders role badges, online status, search input and permission action menu', async () => {
    vi.mocked(conversationsApi.getMembers).mockResolvedValue({
      items: [
        {
          userId: 'u1',
          username: 'alice',
          displayName: 'Alice Owner',
          role: 'OWNER',
          joinedAt: '2026-01-01T00:00:00Z',
          online: true,
        },
        {
          userId: 'u2',
          username: 'bob',
          displayName: 'Bob Admin',
          role: 'ADMIN',
          joinedAt: '2026-01-02T00:00:00Z',
          online: false,
        },
        {
          userId: 'u3',
          username: 'charlie',
          displayName: 'Charlie Member',
          role: 'MEMBER',
          joinedAt: '2026-01-03T00:00:00Z',
          online: true,
        },
      ],
      nextCursor: 'cursor_2',
      hasNext: true,
      totalCount: 10,
    });

    renderWithProviders(
      <MemberList
        conversationId="group_1"
        myRole="owner"
        canAddMembers
        onOpenAddMember={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Alice Owner')).toBeInTheDocument();
    });

    expect(screen.getByText('Chủ nhóm')).toBeInTheDocument();
    expect(screen.getByText('Quản trị')).toBeInTheDocument();
    expect(screen.getByText('Thành viên (10)')).toBeInTheDocument();
    expect(screen.getByText('Tải thêm thành viên')).toBeInTheDocument();

    // Owner sees action button on Bob & Charlie, not on self
    expect(screen.getByLabelText('Thao tác với Bob Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('Thao tác với Charlie Member')).toBeInTheDocument();
    expect(screen.queryByLabelText('Thao tác với Alice Owner')).not.toBeInTheDocument();

    // Opening action menu for Bob Admin shows Demote & Remove options
    fireEvent.click(screen.getByLabelText('Thao tác với Bob Admin'));
    expect(screen.getByText('Hạ xuống Thành viên')).toBeInTheDocument();
    expect(screen.getByText('Xóa khỏi nhóm')).toBeInTheDocument();
  });

  it('AddMemberModal excludes existing members and disables submission when lacking permission', async () => {
    vi.mocked(conversationsApi.getMembers).mockResolvedValue({
      items: [
        {
          userId: 'u1',
          username: 'alice',
          displayName: 'Alice Owner',
          role: 'OWNER',
          joinedAt: '2026-01-01T00:00:00Z',
          online: true,
        },
      ],
      nextCursor: null,
      hasNext: false,
      totalCount: 1,
    });

    vi.mocked(usersApi.getAllUsers).mockResolvedValue([
      {
        id: 'u1',
        username: 'alice',
        email: 'alice@example.com',
        displayName: 'Alice Owner',
        status: 'ACTIVE',
        isActive: true,
        roles: ['ROLE_USER'],
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'u4',
        username: 'david',
        email: 'david@example.com',
        displayName: 'David Outside',
        status: 'ACTIVE',
        isActive: true,
        roles: ['ROLE_USER'],
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);

    renderWithProviders(
      <AddMemberModal
        isOpen
        onClose={vi.fn()}
        conversationId="group_1"
        existingMemberIds={['u1']}
        canAddMembers={false}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('David Outside')).toBeInTheDocument();
    });

    // u1 (Alice Owner) is already in the group -> excluded from selectable list
    expect(screen.queryByText('Alice Owner')).not.toBeInTheDocument();

    // Permission warning shown and submit button disabled
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Thêm vào nhóm/i })).toBeDisabled();
  });

  it('resolveAddMembersErrorMessage maps 409 and 403 clearly', () => {
    const err409 = new AxiosError(
      'Conflict',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { code: 1024, message: 'Already member' },
      },
    );

    const err403 = new AxiosError(
      'Forbidden',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { code: 1015, message: 'Forbidden' },
      },
    );

    expect(resolveAddMembersErrorMessage(err409)).toContain('đã là thành viên');
    expect(resolveAddMembersErrorMessage(err403)).toContain('không có quyền');
  });

  it('MemberList opens separate confirmation for transfer ownership and remove member and calls APIs', async () => {
    vi.mocked(conversationsApi.getMembers).mockResolvedValue({
      items: [
        {
          userId: 'u1',
          username: 'alice',
          displayName: 'Alice Owner',
          role: 'OWNER',
          joinedAt: '2026-01-01T00:00:00Z',
          online: true,
        },
        {
          userId: 'u2',
          username: 'bob',
          displayName: 'Bob Admin',
          role: 'ADMIN',
          joinedAt: '2026-01-02T00:00:00Z',
          online: false,
        },
      ],
      nextCursor: null,
      hasNext: false,
      totalCount: 2,
    });
    vi.mocked(conversationsApi.updateMemberRole).mockResolvedValue({
      conversationId: 'group_1',
      userId: 'u2',
      role: 'OWNER',
      previousOwnerId: 'u1',
      previousOwnerRole: 'ADMIN',
      updatedAt: '2026-01-04T00:00:00Z',
    });
    vi.mocked(conversationsApi.removeMember).mockResolvedValue({
      conversationId: 'group_1',
      removedUserId: 'u2',
      totalMembers: 1,
      leftAt: '2026-01-04T00:00:00Z',
    });

    renderWithProviders(
      <MemberList conversationId="group_1" myRole="owner" canAddMembers />,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Thao tác với Bob Admin')).toBeInTheDocument();
    });

    // Transfer ownership confirmation flow
    fireEvent.click(screen.getByLabelText('Thao tác với Bob Admin'));
    fireEvent.click(screen.getByText('Chuyển quyền chủ nhóm'));
    expect(screen.getByText('Xác nhận chuyển quyền')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Xác nhận chuyển quyền'));

    await waitFor(() => {
      expect(conversationsApi.updateMemberRole).toHaveBeenCalledWith('group_1', 'u2', {
        role: 'OWNER',
      });
    });

    // Remove member confirmation flow
    fireEvent.click(screen.getByLabelText('Thao tác với Bob Admin'));
    fireEvent.click(screen.getByText('Xóa khỏi nhóm'));
    expect(screen.getByText('Xác nhận xóa')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Xác nhận xóa'));

    await waitFor(() => {
      expect(conversationsApi.removeMember).toHaveBeenCalledWith('group_1', 'u2');
    });
  });

  it('LeaveGroupModal lets OWNER choose successor and invokes leaveGroup API', async () => {
    vi.mocked(conversationsApi.getMembers).mockResolvedValue({
      items: [
        {
          userId: 'u1',
          username: 'alice',
          displayName: 'Alice Owner',
          role: 'OWNER',
          joinedAt: '2026-01-01T00:00:00Z',
          online: true,
        },
        {
          userId: 'u2',
          username: 'bob',
          displayName: 'Bob Admin',
          role: 'ADMIN',
          joinedAt: '2026-01-02T00:00:00Z',
          online: true,
        },
      ],
      nextCursor: null,
      hasNext: false,
      totalCount: 2,
    });
    vi.mocked(conversationsApi.leaveGroup).mockResolvedValue({
      conversationId: 'group_1',
      left: true,
      groupDeleted: false,
      newOwnerId: 'u2',
      remainingMembers: 1,
      leftAt: '2026-01-04T00:00:00Z',
    });

    renderWithProviders(
      <LeaveGroupModal
        isOpen
        onClose={vi.fn()}
        conversationId="group_1"
        conversationTitle="Team Alpha"
        myRole="owner"
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Bob Admin')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Bob Admin'));
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận rời nhóm/i }));

    await waitFor(() => {
      expect(conversationsApi.leaveGroup).toHaveBeenCalledWith('group_1', {
        newOwnerId: 'u2',
      });
    });
  });
});
