package com.neu.system.mapper;

import java.util.List;
import com.neu.common.core.domain.entity.VoteOptions;

/**
 * 投票选项Mapper接口
 * 
 * @author neuedu
 * @date 2025-10-20
 */
public interface VoteOptionsMapper 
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
     * 删除投票选项
     * 
     * @param id 投票选项ID
     * @return 结果
     */
    public int deleteVoteOptionsById(Long id);

    /**
     * 批量删除投票选项
     * 
     * @param ids 需要删除的数据ID
     * @return 结果
     */
    public int deleteVoteOptionsByIds(Long[] ids);
}
