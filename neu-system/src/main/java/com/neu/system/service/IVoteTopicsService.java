package com.neu.system.service;

import java.util.List;
import com.neu.common.core.domain.entity.VoteTopics;

/**
 * 投票主题Service接口
 * 
 * @author neuedu
 * @date 2025-10-20
 */
public interface IVoteTopicsService 
{
    /**
     * 查询投票主题
     * 
     * @param id 投票主题ID
     * @return 投票主题
     */
    public VoteTopics selectVoteTopicsById(Long id);

    /**
     * 查询投票主题列表
     * 
     * @param voteTopics 投票主题
     * @return 投票主题集合
     */
    public List<VoteTopics> selectVoteTopicsList(VoteTopics voteTopics);

    /**
     * 新增投票主题
     * 
     * @param voteTopics 投票主题
     * @return 结果
     */
    public int insertVoteTopics(VoteTopics voteTopics);

    /**
     * 修改投票主题
     * 
     * @param voteTopics 投票主题
     * @return 结果
     */
    public int updateVoteTopics(VoteTopics voteTopics);

    /**
     * 批量删除投票主题
     * 
     * @param ids 需要删除的投票主题ID
     * @return 结果
     */
    public int deleteVoteTopicsByIds(Long[] ids);

    /**
     * 删除投票主题信息
     * 
     * @param id 投票主题ID
     * @return 结果
     */
    public int deleteVoteTopicsById(Long id);
}
