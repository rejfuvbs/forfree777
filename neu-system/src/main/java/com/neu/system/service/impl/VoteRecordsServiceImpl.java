package com.neu.system.service.impl;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.neu.system.mapper.VoteRecordsMapper;
import com.neu.common.core.domain.entity.VoteRecords;
import com.neu.system.service.IVoteRecordsService;

/**
 * 投票记录Service业务层处理
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@Service
public class VoteRecordsServiceImpl implements IVoteRecordsService 
{
    @Autowired
    private VoteRecordsMapper voteRecordsMapper;

    /**
     * 查询投票记录
     * 
     * @param id 投票记录ID
     * @return 投票记录
     */
    @Override
    public VoteRecords selectVoteRecordsById(Long id)
    {
        return voteRecordsMapper.selectVoteRecordsById(id);
    }

    /**
     * 查询投票记录列表
     * 
     * @param voteRecords 投票记录
     * @return 投票记录
     */
    @Override
    public List<VoteRecords> selectVoteRecordsList(VoteRecords voteRecords)
    {
        return voteRecordsMapper.selectVoteRecordsList(voteRecords);
    }

    /**
     * 新增投票记录
     * 
     * @param voteRecords 投票记录
     * @return 结果
     */
    @Override
    public int insertVoteRecords(VoteRecords voteRecords)
    {
        return voteRecordsMapper.insertVoteRecords(voteRecords);
    }

    /**
     * 修改投票记录
     * 
     * @param voteRecords 投票记录
     * @return 结果
     */
    @Override
    public int updateVoteRecords(VoteRecords voteRecords)
    {
        return voteRecordsMapper.updateVoteRecords(voteRecords);
    }

    /**
     * 批量删除投票记录
     * 
     * @param ids 需要删除的投票记录ID
     * @return 结果
     */
    @Override
    public int deleteVoteRecordsByIds(Long[] ids)
    {
        return voteRecordsMapper.deleteVoteRecordsByIds(ids);
    }

    /**
     * 删除投票记录信息
     * 
     * @param id 投票记录ID
     * @return 结果
     */
    @Override
    public int deleteVoteRecordsById(Long id)
    {
        return voteRecordsMapper.deleteVoteRecordsById(id);
    }
}
