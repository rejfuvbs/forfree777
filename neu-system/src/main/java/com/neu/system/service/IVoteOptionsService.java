package com.neu.system.service;

import java.util.List;
import com.neu.common.core.domain.entity.VoteOptions;

/**
 * 投票选项Service接口
 * 
 * @author neuedu
 * @date 2025-10-20
 */
public interface IVoteOptionsService 
{
    /**
     * 查询投票选项
     * 
     * @param id 投票选项ID
     * @return 投票选项
     */
    public VoteOptions selectVoteOptionsById(Long id);

    /**
     * 查询投票选项列表
     * 
     * @param voteOptions 投票选项
     * @return 投票选项集合
     */
    public List<VoteOptions> selectVoteOptionsList(VoteOptions voteOptions);

    /**
     * 新增投票选项
     * 
     * @param voteOptions 投票选项
     * @return 结果
     */
    public int insertVoteOptions(VoteOptions voteOptions);

    /**
     * 修改投票选项
     * 
     * @param voteOptions 投票选项
     * @return 结果
     */
    public int updateVoteOptions(VoteOptions voteOptions);

    /**
     * 批量删除投票选项
     * 
     * @param ids 需要删除的投票选项ID
     * @return 结果
     */
    public int deleteVoteOptionsByIds(Long[] ids);

    /**
     * 删除投票选项信息
     * 
     * @param id 投票选项ID
     * @return 结果
     */
    public int deleteVoteOptionsById(Long id);
}
